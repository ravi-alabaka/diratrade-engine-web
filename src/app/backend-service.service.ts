import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { distinctUntilChanged, map, shareReplay } from 'rxjs/operators';
import { AppState } from './model/app-state';
import { KiteSettings } from './model/app-settings';
import { Position } from './model/position';
import { PositionDetails } from './model/position-details';
import { ScannedStock } from './model/scanned-stock';

@Injectable({ providedIn: 'root' })
export class BackendServiceService {
  private readonly baseURL = '';
  private readonly contextPath = '/api/bot';
  private readonly url = this.baseURL + this.contextPath;

  private readonly botHealthSubject = new BehaviorSubject<AppState | null>(null);
  readonly botHealthState$ = this.botHealthSubject.asObservable();

  readonly botRunning$ = this.botHealthState$.pipe(
    map(state => this.isBotRunning(state)),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly errorCount$ = this.botHealthState$.pipe(
    map(state => state?.errors?.length ?? 0),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly errors$ = this.botHealthState$.pipe(
    map(state => state?.errors ?? []),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly positions$ = this.botHealthState$.pipe(
    map(state => state?.positions ?? []),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly activeStocks$ = this.botHealthState$.pipe(
    map(state => state?.activeStocks ?? []),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly scannerRunning$ = this.botHealthState$.pipe(
    map(state => !!state?.scanner?.running),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly marketDataRunning$ = this.botHealthState$.pipe(
    map(state => !!state?.marketData?.running),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly brokerSyncRunning$ = this.botHealthState$.pipe(
    map(state => !!state?.brokerSync?.running),
    distinctUntilChanged(),
    shareReplay(1)
  );

  readonly systemStatus$ = this.botHealthState$.pipe(
    map(state => state?.status ?? 'UNKNOWN'),
    distinctUntilChanged(),
    shareReplay(1)
  );

  constructor(private http: HttpClient) { }

  updateBotHealth(partial: Partial<AppState>): void {
    const current = this.botHealthSubject.getValue();
    const merged: AppState = {
      ...(current || {}),
      ...partial,
      brokerSync: { ...(current?.brokerSync || {}), ...(partial.brokerSync || {}) },
      marketData: { ...(current?.marketData || {}), ...(partial.marketData || {}) },
      scanner: { ...(current?.scanner || {}), ...(partial.scanner || {}) }
    };
    this.botHealthSubject.next(merged);
  }

  private isBotRunning(state: AppState | null): boolean {
    return !!(state && state.marketData?.running && state.brokerSync?.running);
  }

  refreshBotHealth(): void {
    this.http.get<AppState>(this.url + '/app-state').subscribe({
      next: state => this.updateBotHealth(state),
      error: err => console.error('❌ Failed to refresh bot health', err)
    });
  }

  fetchInitialPositions(): void {
    this.http.get<Position[]>(this.url + '/app-positions').subscribe({
      next: positions => this.updateBotHealth({ positions }),
      error: err => console.error(err)
    });
  }

  getPositionDetails(symbol: string, entryTime: string) {
    return this.http.get<PositionDetails>(this.url + '/positions/' + encodeURIComponent(symbol) + '/details', {
      params: { entryTime }
    });
  }

  fetchInitialStocks(): void {
    this.http.get<ScannedStock[]>(this.url + '/app-stocks').subscribe({
      next: activeStocks => this.updateBotHealth({ activeStocks }),
      error: err => console.error(err)
    });
  }

  startBot(payload: unknown) {
    return this.http.post(this.url + '/start', payload, { responseType: 'text' });
  }

  stopBot() {
    return this.http.post(this.url + '/stop', {}, { responseType: 'text' });
  }

  restart() {
    return this.http.get(this.url + '/restart');
  }

  getKiteLoginURL(kiteSettings: KiteSettings) {
    return this.http.post(this.url + '/kite/login', { kiteSettings }, { responseType: 'text' });
  }
}
