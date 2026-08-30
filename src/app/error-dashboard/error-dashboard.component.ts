import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { BackendServiceService } from '../backend-service.service';
import { LogEntry } from '../model/log-entry';
import { MatTableDataSource } from '@angular/material/table';
import { AppState } from '../model/app-state';
import { MatDialog } from '@angular/material/dialog';
import { DailogComponent } from '../error-page/dailog-page.component';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';

@Component({
  selector: 'app-error-dashboard',
  templateUrl: './error-dashboard.component.html',
  styleUrls: ['./error-dashboard.component.css']
})
export class ErrorDashboardComponent implements OnInit {
  cols = ['time', 'message'];
  @Input() errors: LogEntry[] = [];
  @Input() warnings: LogEntry[] = [];
  constructor(private backendService: BackendServiceService, private dialog: MatDialog) { }

  ngOnInit(): void {

    this.backendService.botHealthState$.subscribe((state: AppState | null) => {
      if (!state) return;

      this.errors = state.errors ? state.errors : [];
      this.updateErrorTable();
      this.warnings = state.warnings ? state.warnings : [];
      this.updateWarningTable();

      console.info("AppState updated:", state);
    });
  }




  displayedColumns: string[] = ['time', 'message'];

  errorDataSource = new MatTableDataSource<LogEntry>([]);
  warningDataSource = new MatTableDataSource<LogEntry>([]);

  @ViewChild('errorsPaginator') errorsPaginator!: MatPaginator;
  @ViewChild('warningsPaginator') warningsPaginator!: MatPaginator;

  @ViewChild('errorSort') errorSort!: MatSort;
  @ViewChild('warningSort') warningSort!: MatSort;



  ngOnChanges(changes: SimpleChanges): void {
    if (changes['errors']) {
      this.updateErrorTable();
    }
    if (changes['warnings']) {
      this.updateWarningTable();
    }
  }

  private updateErrorTable() {
    this.errorDataSource.data = this.limit(this.errors);
    setTimeout(() => {
      this.errorDataSource.sort = this.errorSort;
      this.errorDataSource.paginator = this.errorsPaginator;
    }
    );
  }

  private updateWarningTable() {
    this.warningDataSource.data = this.limit(this.warnings);
    setTimeout(() => {
      this.warningDataSource.sort = this.warningSort;
      this.warningDataSource.paginator = this.warningsPaginator;
    });
  }

  // ?? Limit rows (avoid UI lag)
  private limit(data: LogEntry[]): LogEntry[] {
    return data.slice(-100).reverse(); // latest first
  }

  // ?? Format time
  formatTime(ts: number): string {
    return new Date(ts).toLocaleTimeString();
  }

  // ?? Open dialog with the full message text
  openDetails(row: LogEntry) {
    const isError = row.level === 'ERROR';
    this.dialog.open(DailogComponent, {
      width: '750px',
      data: {
        title: isError ? 'Error Details' : 'Warning Details',
        msg: row.message,
        icon: isError ? 'error' : 'warning',
        type: isError ? 'error' : 'warning',
        showCancel: false
      },
    });
  }


}
