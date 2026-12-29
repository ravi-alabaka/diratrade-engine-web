import { CommonModule } from '@angular/common';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { PositionDetails } from '../model/position-details';
import { PositionDetailsComponent } from './position-details.component';

describe('PositionDetailsComponent', () => {
  let fixture: ComponentFixture<PositionDetailsComponent>;
  let http: HttpTestingController;
  const position = { symbol: 'M&M', entryTime: '2026-08-04T10:00:00' };
  const details: PositionDetails = {
    positionId: 12, symbol: 'M&M', status: 'OPEN', managementMode: 'STRUCTURAL_RISK_REDUCTION',
    buildStage: 'FULLY_BUILT', strategyName: null, entryTime: '2026-08-04T10:00:00+05:30',
    createdAt: '2026-12-06T16:00:00+05:30', updatedAt: null, exitTime: null,
    asOf: '2026-08-04T11:30:00+05:30', ageBasis: 'Replay / last market observation', ageMinutes: 90,
    quantity: 150, originalQuantity: 300, averagePrice: 100, entryPrice: 100, currentPrice: 107,
    remainingCapital: 15000, originalCapital: 30000, realizedGrossPnl: 1050, unrealizedGrossPnl: 1050,
    transactionCosts: 0, estimatedNetPnl: 2100, confirmedSellOrders: 1, profitHarvestCount: 1, confirmedSoldQuantity: 150,
    protection: { firstStop: 97.5, finalStop: 96, activeStop: 100, initialRunnerProtection: 100, hourlyStructuralStop: null,
      stopConfirmation: 'Runner: completed hourly close; original SL2: immediate price breach',
      plannedDefensiveQuantity: 150, confirmedDefensiveQuantity: 0, pendingExitReason: null },
    profitManagement: { monitoringActivated: true, peakCloseGainPercent: 7, harvestFloorPercent: 6, plannedQuantity: 150,
      confirmedQuantity: 150, averageFillPrice: 107, realizedGrossPnl: 1050, triggerReason: 'PROFIT_HARVEST_MANDATORY',
      completedAt: '2026-08-04T10:30:00+05:30', runnerActive: true, runnerActivatedAt: '2026-08-04T10:30:00+05:30', lastHourlyReview: null },
    activities: [{ orderId: 4, side: 'SELL', category: 'PROFIT_HARVEST', reason: 'PROFIT_HARVEST_MANDATORY', status: 'PARTIAL',
      signalTime: null, decisionTime: '2026-08-04T10:30:00+05:30', fillTime: null, requestedQuantity: 150, filledQuantity: 50,
      averageFillPrice: null, referencePrice: 107, confirmedValue: null, brokerOrderId: null, inferredPositionLink: true }],
    notes: ['Age is measured at the replay market observation.']
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PositionDetailsComponent],
      imports: [CommonModule, HttpClientTestingModule, MatDialogModule, MatButtonModule, MatIconModule, NoopAnimationsModule],
      providers: [{ provide: MAT_DIALOG_DATA, useValue: { ...position } }, { provide: MatDialogRef, useValue: { close: jasmine.createSpy('close') } }]
    }).compileComponents();
    fixture = TestBed.createComponent(PositionDetailsComponent);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => { fixture.destroy(); http.verify(); });
  const url = '/api/bot/positions/M%26M/details';

  it('loads only the selected entry and renders age, creation date, protection and confirmed exit history', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Loading position history');
    const request = http.expectOne(r => r.url === url && r.params.get('entryTime') === position.entryTime);
    expect(request.request.method).toBe('GET');request.flush(details);fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('1h 30m');expect(text).toContain('Record created');expect(text).toContain('06 Dec 2026');
    expect(text).toContain('Mandatory profit booking');expect(text).toContain('50 / 150');expect(text).toContain('Reference only');
    expect(text).toContain('completed hourly close');expect(text).toContain('Original / remaining shares');
    expect(fixture.nativeElement.querySelector('table').textContent).toContain('SELL');
    expect(fixture.nativeElement.querySelector('.history-scroll').tabIndex).toBe(0);
    expect(text).toContain('SL1 was retired');
  });

  it('shows a recoverable error and clears it on retry without displaying raw server errors', () => {
    fixture.detectChanges();http.expectOne(r => r.url === url).flush({ message: 'internal stack trace' }, { status: 404, statusText: 'Not Found' });fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('could not be found');
    expect(fixture.nativeElement.textContent).not.toContain('internal stack trace');
    fixture.nativeElement.querySelector('[role="alert"] button').click();fixture.detectChanges();
    http.expectOne(r => r.url === url).flush({ ...details, activities: [] });fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).toBeNull();expect(fixture.nativeElement.textContent).toContain('No order history is recorded');
  });

  it('does not guess another campaign when the overview lacks an entry time', () => {
    fixture.componentInstance.position.entryTime = undefined;fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('entry time is unavailable');http.expectNone(r => r.url === url);
  });

  it('cancels an outstanding request when the popup is closed', () => {
    fixture.detectChanges();const request = http.expectOne(r => r.url === url);fixture.destroy();expect(request.cancelled).toBeTrue();
  });
});
