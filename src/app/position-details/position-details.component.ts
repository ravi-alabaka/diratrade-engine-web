import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Subscription } from 'rxjs';
import { BackendServiceService } from '../backend-service.service';
import { Position } from '../model/position';
import { PositionActivity, PositionDetails } from '../model/position-details';

@Component({
  selector: 'app-position-details',
  templateUrl: './position-details.component.html',
  styleUrls: ['./position-details.component.css']
})
export class PositionDetailsComponent implements OnInit, OnDestroy {
  loading = true;
  error = '';
  details: PositionDetails | null = null;
  private request?: Subscription;

  constructor(@Inject(MAT_DIALOG_DATA) public position: Position, private backend: BackendServiceService) { }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.request?.unsubscribe();
    this.error = '';
    this.details = null;
    if (!this.position.entryTime) {
      this.loading = false;
      this.error = 'The entry time is unavailable. Refresh the position overview and open this position again.';
      return;
    }
    this.loading = true;
    this.request = this.backend.getPositionDetails(this.position.symbol, this.position.entryTime).subscribe({
      next: details => { this.details = details; this.loading = false; },
      error: error => {
        this.loading = false;
        this.error = error.status === 404
          ? 'This position entry could not be found. Refresh the overview to see the latest positions.'
          : 'Position details could not be loaded. Please try again.';
      }
    });
  }

  ngOnDestroy(): void { this.request?.unsubscribe(); }

  age(minutes: number): string {
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const remaining = minutes % 60;
    return `${days ? days + 'd ' : ''}${hours ? hours + 'h ' : ''}${remaining}m`;
  }

  label(value: string | null | undefined): string {
    if (!value) return 'Not recorded';
    const labels: { [key: string]: string } = {
      STRUCTURAL_SL1_REDUCTION: 'SL1 defensive reduction',
      STRUCTURAL_SL2_INVALIDATION: 'SL2 final exit',
      PROFIT_HARVEST_MANDATORY: 'Mandatory profit booking',
      PROFIT_HARVEST_RETRACEMENT: 'Peak-retracement profit booking',
      PROFIT_HARVEST_MOMENTUM: 'Momentum profit booking',
      PROFIT_HOURLY_STRUCTURAL_EXIT: 'Hourly runner exit'
    };
    return labels[value] || value.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  eventTime(activity: PositionActivity): string | null {
    return activity.fillTime || activity.decisionTime || activity.signalTime;
  }
}
