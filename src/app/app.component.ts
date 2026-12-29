import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, HostListener, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { BackendServiceService } from './backend-service.service';
import { DailogComponent } from './error-page/dailog-page.component';
import { WebSocketService } from './web-socket';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  showLoading = false;
  title = 'raalab-tradebreeze-app';
  breakpoint = 2;

  botRunning$!: Observable<boolean>;
  errorCount$!: Observable<number>;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    private backendService: BackendServiceService,
    private dialog: MatDialog,
    private websocket: WebSocketService
  ) { }

  ngOnInit(): void {
    this.breakpoint = window.innerWidth <= 800 ? 1 : 2;
    this.botRunning$ = this.backendService.botRunning$;
    this.errorCount$ = this.backendService.errorCount$;
    this.backendService.refreshBotHealth();
    this.websocket.connect();
  }

  ngOnDestroy(): void {
    this.websocket.disconnect();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: UIEvent): void {
    this.breakpoint = (event.target as Window).innerWidth <= 800 ? 1 : 2;
  }

  refreshData(): void { }

  openDialog(data: any): void {
    this.dialog.open(DailogComponent, {
      closeOnNavigation: false,
      width: '500px',
      data
    });
    this.dialog.afterAllClosed.subscribe(result => {
      console.log('Dialog closed with result:', result);
      this.backendService.refreshBotHealth();
    });
  }

  navigate(path: string): void {
    this.router.navigateByUrl(path);
  }

  startBot(): void {
    const ref = this.dialog.open(DailogComponent, {
      closeOnNavigation: false,
      width: '500px',
      data: { title: 'Confirm', msg: 'do you want proceed?', showCancel: true }
    });

    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.showLoading = true;
      this.backendService.botHealthState$.pipe(take(1)).subscribe(state => {
        const isOffline = state?.mode === 'OFFLINE';

        if (isOffline) {
          setTimeout(() => { this.showLoading = false; }, 2000);
        }

        this.backendService.startBot({}).subscribe({
          next: res => {
            if (res === 'Bot started' && !isOffline) {
              setTimeout(() => {
                this.showLoading = false;
                this.openDialog({ title: 'Confirmation', msg: 'Bot Start Initiated Succesfully!', showCancel: false });
              }, 2000);
            }
          },
          error: err => {
            setTimeout(() => { this.showLoading = false; }, 2000);
            setTimeout(() => this.openDialog({ title: 'Error', msg: JSON.stringify(err), showCancel: false }), 2000);
          }
        });
      });
    });
  }

  stopBot(): void {
    const ref = this.dialog.open(DailogComponent, {
      closeOnNavigation: false,
      width: '500px',
      data: { title: 'Confirm', msg: 'do you want proceed?', showCancel: true }
    });

    ref.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.showLoading = true;
      this.backendService.stopBot().subscribe({
        next: res => {
          console.log(res);
          setTimeout(() => {
            this.showLoading = false;
            this.openDialog({ title: 'Confirmation', msg: 'Stop Initiated Succesfully!', showCancel: true });
          }, 3000);
        },
        error: err => {
          setTimeout(() => { this.showLoading = false; }, 500);
          setTimeout(() => this.openDialog({ title: 'Error', msg: JSON.stringify(err), showCancel: false }), 500);
        }
      });
    });
  }
}
