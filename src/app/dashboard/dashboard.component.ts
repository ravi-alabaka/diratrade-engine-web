
import { ActivatedRoute } from '@angular/router';

import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { BackendServiceService } from '../backend-service.service';
import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { ScannedStock } from '../model/scanned-stock';
import { Position } from '../model/position';
import { MockApiService } from '../mock-api.service';
import { AppState } from '../model/app-state';
import { LogEntry } from '../model/log-entry';
import { WebSocketService } from '../web-socket';
import { DailogComponent } from '../error-page/dailog-page.component';
import { DailogData } from '../model/dailog-date';
import { PositionDetailsComponent } from '../position-details/position-details.component';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements AfterViewInit {

  appState!: AppState;

  stockDS = new MatTableDataSource<ScannedStock>();
  positionDS = new MatTableDataSource<Position>();

  stockColumns = ['symbol', 'price', 'scanTime', 'candleSize', 'lastTickTime'];
  positionColumns = ['symbol', 'quantity', 'avgPrice', 'currentPrice', 'pnlUnrealized', 'buildStage', 'sltp', 'pnlRealizedHarvestCount'];


  @ViewChild('stockPaginator') stockPaginator!: MatPaginator;
  @ViewChild('positionPaginator') positionPaginator!: MatPaginator;

  @ViewChild('stockSort') stockSort!: MatSort;
  @ViewChild('positionSort') positionSort!: MatSort;

  constructor(private mock: MockApiService, private backendService: BackendServiceService, private websocket: WebSocketService
    , private route: ActivatedRoute, private dialog: MatDialog
  ) {
    
   }


  ngOnInit(): void {
    // ? Just trigger initial REST load
    this.backendService.refreshBotHealth();

    // ? NO websocket.connect() here

    // ? Subscribe to state
    this.backendService.botHealthState$.subscribe((state: AppState | null) => {
      if (!state) return;
      
      this.appState = state;

      this.stockDS.data = state.activeStocks || [];
      this.positionDS.data = state.positions || [];

      console.info("AppState updated:", state);
    });
    this.route.queryParams.subscribe(params => {
      if (params['kite'] === 'success') {
        this.onKiteLoginSuccess();
      } else if (params['kite'] === 'error') {
        this.onKiteLoginError();
      }
    });
      // this.loadMockData();  
  }
  onKiteLoginSuccess() {

    setTimeout(() => {
      this.openDialog({ title: 'Confirmation', icon: 'rocket_launch', msg: 'Kite Login Successful!', showCancel: false });
    }, 600);
    this.backendService.refreshBotHealth();
  }
  onKiteLoginError() {
    setTimeout(() => {
      this.openDialog({ title: 'Error', icon: 'cancel', msg: 'Kite Login Failed!', showCancel: false });
    }, 600);
  }


  ngAfterViewInit() {
    this.stockDS.paginator = this.stockPaginator;
    this.positionDS.paginator = this.positionPaginator;

    this.stockDS.sort = this.stockSort;
    this.positionDS.sort = this.positionSort;

    // ?? Fix numeric sorting
    this.positionDS.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'pnlUnrealized':
          return parseFloat(item.pnlUnrealized || '0');
        case 'ltp':
          return parseFloat(item.currentPrice);
        default:
          return (item as any)[property];
      }
    };
  }


  openDialog(data: DailogData): void {
    this.dialog.open(DailogComponent, {
      closeOnNavigation: false,
      width: '500px',
      data: data,
    });
    this.dialog.afterAllClosed.subscribe((result: any) => {
      console.log('Dialog closed with result:', result);
      // ? Trigger refresh only if action was successful
      this.backendService.refreshBotHealth();
    });
  }

  openPositionDetails(event: Event, position: Position): void {
    event.preventDefault();
    this.dialog.open(PositionDetailsComponent, {
      width: '1060px',
      maxWidth: '96vw',
      maxHeight: '94vh',
      panelClass: 'position-details-dialog',
      data: position,
      ariaLabel: position.symbol + ' position details',
      restoreFocus: true
    });
  }

  getBuildStageClass(stage: string | null | undefined): string {
    if (!stage) return 'stage-default';

    switch (stage) {
      case 'INITIAL':
        return 'stage-initial';

      case 'ADD1':
      case 'ADD2':
      case 'ADD3':
        return 'stage-building';

      case 'FULLY_BUILT':
        return 'stage-complete';

      default:
        return 'stage-default';
    }
  }


  loadMockData() {
    const mockErrors = this.generateMockLogs('ERROR');
    const mockWarnings = this.generateMockLogs('WARN');

    this.appState = {
      mode: 'LIVE',
      status: 'OK',
      errors: mockErrors,
      warnings: mockWarnings,

      numberOfActiveStocks: 25,
      numberOfOpenPositons: 12,
      numberOfOrdersPlacedToday: 18,
      numberOfPositionsClosedToday: 3,
      totalPnLRealized: 4000.23234,
      totalPnLUnrealized: -2000.345345,

      marketData: {
        running: true,
        lastRunTime: new Date(),
        delayMs: 120,
        error: ''
      },

      brokerSync: {
        running: true,
        lastRunTime: new Date(),
        delayMs: 200,
        error: ''
      },

      scanner: {
        running: true,
        lastScanTime: new Date(),
        lastRunTime: new Date(),
        delayMs: 300,
        error: '',
        stocksScanned: 40,
        stocksScannedToday: ['RELIANCE', 'TCS', 'INFY']
      },
      positions: [
        {
          symbol: 'RELIANCE',
          avgPrice: 2450.50,
          quantity: 10,
          buildStage: 'BUILDING',
          currentPrice: '2485.20',
          pnlUnrealized: '+347.00',
          pnlUnRPercent: '+1.42',
          pnlRealized: '+120.00',
          harvestCount: 3,
          sltpCurrent: '2445',
          target: '2520',
          holdingPeriod: 1
        },
        {
          symbol: 'TCS',
          avgPrice: 3520.00,
          quantity: 5,
          buildStage: 'COMPLETE',
          currentPrice: '3490.00',
          pnlUnrealized: '-150.00',
          pnlUnRPercent: '-0.85',
          pnlRealized: '-40.00',
          harvestCount: 1,
          sltpInit: '3450',
          sltpCurrent: '3475',
          target: '3600',
          holdingPeriod: 2
        },
        {
          symbol: 'INFY',
          avgPrice: 1505.75,
          quantity: 15,
          buildStage: 'INITIAL',
          currentPrice: '1522.10',
          pnlUnrealized: '+245.25',
          pnlUnRPercent: '+1.08',
          pnlRealized: '+80.50',
          harvestCount: 2,
          sltpInit: '1480',
          sltpCurrent: '1495',
          target: '1560',
          holdingPeriod: 0
        },
        {
          symbol: 'HDFCBANK',
          avgPrice: 1620.00,
          quantity: 8,
          buildStage: 'BUILDING',
          currentPrice: '1602.50',
          pnlUnrealized: '-140.00',
          pnlUnRPercent: '-1.08',
          pnlRealized: '-25.00',
          harvestCount: 4,
          sltpInit: '1580',
          sltpCurrent: '1595',
          target: '1680',
          holdingPeriod: 1
        },
        {
          symbol: 'ICICIBANK',
          avgPrice: 980.00,
          quantity: 20,
          buildStage: 'COMPLETE',
          currentPrice: '1012.30',
          pnlUnrealized: '+646.00',
          pnlUnRPercent: '+3.29',
          pnlRealized: '+155.25',
          harvestCount: 2,
          sltpInit: '950',
          sltpCurrent: '990',
          target: '1050',
          holdingPeriod: 3
        },
        {
          symbol: 'SBIN',
          avgPrice: 610.00,
          quantity: 25,
          buildStage: 'BUILDING',
          currentPrice: '598.40',
          pnlUnrealized: '-290.00',
          pnlUnRPercent: '-1.90',
          pnlRealized: '-65.75',
          harvestCount: 5,
          sltpInit: '590',
          sltpCurrent: '600',
          target: '640',
          holdingPeriod: 1
        },
        {
          symbol: 'LT',
          avgPrice: 3200.00,
          quantity: 4,
          buildStage: 'INITIAL',
          currentPrice: '3255.00',
          pnlUnrealized: '+220.00',
          pnlUnRPercent: '+1.72',
          pnlRealized: '+30.00',
          harvestCount: 1,
          sltpInit: '3100',
          sltpCurrent: '3180',
          target: '3350',
          holdingPeriod: 0
        }
      ],
      activeStocks: [
        {
          symbol: 'RELIANCE',
          price: 2485.20,
          scanTime: '2026-09-19T09:20:15',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:14'
        },
        {
          symbol: 'TCS',
          price: 3490.00,
          scanTime: '2026-09-19T09:20:10',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:09'
        },
        {
          symbol: 'INFY',
          price: 1522.10,
          scanTime: '2026-09-19T09:20:18',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:17'
        },
        {
          symbol: 'HDFCBANK',
          price: 1602.50,
          scanTime: '2026-09-19T09:20:05',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:04'
        },
        {
          symbol: 'ICICIBANK',
          price: 1012.30,
          scanTime: '2026-09-19T09:20:12',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:11'
        },
        {
          symbol: 'SBIN',
          price: 598.40,
          scanTime: '2026-09-19T09:20:22',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:21'
        },
        {
          symbol: 'LT',
          price: 3255.00,
          scanTime: '2026-09-19T09:20:08',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:07'
        },
        {
          symbol: 'AXISBANK',
          price: 1125.60,
          scanTime: '2026-09-19T09:20:25',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:24'
        },
        {
          symbol: 'BAJFINANCE',
          price: 7205.50,
          scanTime: '2026-09-19T09:20:30',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:29'
        },
        {
          symbol: 'ITC',
          price: 435.75,
          scanTime: '2026-09-19T09:20:35',
          candleSize: 1,
          lastTickTime: '2026-09-19T09:20:34'
        }
      ]

    };

    this.stockDS.data = this.appState.activeStocks || [];
    this.positionDS.data = this.appState.positions || [];

    // ? Also push into the shared state so the notifications badge/error-dashboard have data
    this.backendService.updateBotHealth({ errors: mockErrors, warnings: mockWarnings });
  }

  private generateMockLogs(level: 'ERROR' | 'WARN'): LogEntry[] {
    const symbols = ['RELIANCE', 'TCS', 'INFY', 'HDFCBANK', 'ICICIBANK', 'SBIN'];
    const errorMessages = [
      'Order placement failed: insufficient margin available for symbol RELIANCE at price 2485.20, please top up your trading account balance before retrying',
      'Broker API connection timed out after 3 retries while fetching latest quote',
      'Unable to parse tick data from market feed: malformed JSON payload received',
      'Position reconciliation mismatch detected between local ledger and broker holdings'
    ];
    const warnMessages = [
      'Price feed delayed by more than 5 seconds for symbol TCS, using last known tick',
      'Order modification rejected by broker: price outside circuit limit, retrying with adjusted price band',
      'Scanner took longer than expected to complete this cycle',
      'SL/TP levels not updated for INFY due to stale candle data'
    ];

    const messages = level === 'ERROR' ? errorMessages : warnMessages;

    return messages.map((message, i) => ({
      symbol: symbols[i % symbols.length],
      timestamp: new Date(Date.now() - i * 60000).toISOString(),
      level,
      message,
      logger: 'com.tradeyantra.engine.OrderService',
      thread: 'scheduler-pool-' + (i + 1),
      exception: level === 'ERROR' ? 'java.lang.RuntimeException' : '',
      stackTrace: level === 'ERROR' ? 'at com.tradeyantra.engine.OrderService.placeOrder(OrderService.java:' + (120 + i) + ')' : ''
    }));
  }

  formatUptime(totalSeconds: number): string {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;

    return `${h}h ${m}m ${s}s`;
  }
}




