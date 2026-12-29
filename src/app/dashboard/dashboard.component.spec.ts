import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardComponent } from './dashboard.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { of } from 'rxjs';
import { BackendServiceService } from '../backend-service.service';
import { MockApiService } from '../mock-api.service';
import { WebSocketService } from '../web-socket';
import { PositionDetailsComponent } from '../position-details/position-details.component';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let dialog: jasmine.SpyObj<MatDialog>;
  const position = { symbol: 'TEST', entryTime: '2026-08-04T10:00:00', quantity: 300, avgPrice: 100, currentPrice: '107' };

  beforeEach(async () => {
    dialog = jasmine.createSpyObj('MatDialog', ['open']);
    await TestBed.configureTestingModule({
      declarations: [ DashboardComponent ],
      imports: [NoopAnimationsModule, MatTableModule, MatCardModule, MatIconModule, MatPaginatorModule, MatSortModule, MatSlideToggleModule],
      providers: [
        { provide: BackendServiceService, useValue: { refreshBotHealth: jasmine.createSpy('refresh'), botHealthState$: of({ positions: [position] }) } },
        { provide: MockApiService, useValue: {} }, { provide: WebSocketService, useValue: {} },
        { provide: ActivatedRoute, useValue: { queryParams: of({}) } }, { provide: MatDialog, useValue: dialog }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  afterEach(() => fixture.destroy());
  it('opens the selected position in a dialog without navigating the dashboard', () => {
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('.position-link');
    expect(link.textContent).toContain('TEST');expect(link.getAttribute('aria-haspopup')).toBe('dialog');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });link.dispatchEvent(event);
    expect(event.defaultPrevented).toBeTrue();expect(dialog.open).toHaveBeenCalledWith(PositionDetailsComponent, jasmine.objectContaining({ data: position, restoreFocus: true }));
  });
});
