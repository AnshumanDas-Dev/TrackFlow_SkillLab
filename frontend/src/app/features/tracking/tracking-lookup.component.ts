import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { Shipment, TrackingEvent } from '../../core/models/trackflow.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-tracking-lookup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule, StatusBadgeComponent],
  template: `
    <div class="mb-4">
      <h1 class="tf-page-title mb-1">Track Shipment</h1>
      <p class="tf-page-subtitle mb-0">Enter a tracking number (e.g., TF-2026-1001) to view live status and history</p>
    </div>

    <div class="tf-card p-4 mb-4">
      <form (ngSubmit)="lookup()" class="d-flex gap-2" style="max-width: 480px;">
        <input type="text" class="form-control" placeholder="Enter Tracking Number..."
               [(ngModel)]="trackingNumber" name="trackingNumber" required>
        <button type="submit" class="btn btn-primary px-4" [disabled]="loading || !trackingNumber.trim()">
          {{ loading ? 'Searching...' : 'Track' }}
        </button>
      </form>
      @if (error) {
        <div class="text-danger small mt-2">{{ error }}</div>
      }
    </div>

    @if (shipment) {
      <div class="tf-card p-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 border-bottom pb-3 mb-3">
          <div>
            <div class="text-secondary small text-uppercase fw-semibold" style="font-size: 0.7rem; letter-spacing: 0.05em;">Tracking Number</div>
            <h5 class="fw-bold tf-mono mb-1">{{ shipment.trackingNumber }}</h5>
            <small class="text-secondary">{{ shipment.originHub.city }} → {{ shipment.destinationHub.city }}</small>
          </div>
          <div class="d-flex align-items-center gap-2">
            <app-status-badge [status]="shipment.status"></app-status-badge>
            <a [routerLink]="['/shipments', shipment.id]" class="btn btn-sm btn-outline-primary">Full Details</a>
          </div>
        </div>

        <h6 class="fw-semibold small text-uppercase text-secondary mb-3">Event History</h6>
        @if (events.length === 0) {
          <div class="text-secondary small py-3">No tracking events recorded yet.</div>
        } @else {
          <div class="mt-2">
            @for (e of events; track e.id) {
              <div class="tf-timeline-item">
                <span class="tf-timeline-dot"></span>
                <div class="d-flex justify-content-between align-items-center">
                  <app-status-badge [status]="e.status"></app-status-badge>
                  <small class="text-muted">{{ e.eventTime | date:'medium' }}</small>
                </div>
                <div class="fw-medium small mt-1">{{ e.location }}</div>
                @if (e.remarks) {
                  <div class="text-secondary small">{{ e.remarks }}</div>
                }
              </div>
            }
          </div>
        }
      </div>
    } @else if (!loading && !error) {
      <div class="tf-card p-5 text-center text-secondary small">
        <lucide-icon name="map-pin" [size]="24" class="text-primary mb-2"></lucide-icon>
        <div class="fw-medium text-dark">Ready to track</div>
        <div>Enter a tracking number above to view shipment status and route history.</div>
      </div>
    }
  `
})
export class TrackingLookupComponent {
  trackingNumber = '';
  shipment: Shipment | null = null;
  events: TrackingEvent[] = [];
  loading = false;
  error = '';

  constructor(private api: TrackFlowApiService) {}

  lookup(): void {
    const code = this.trackingNumber.trim();
    if (!code) return;
    this.loading = true;
    this.error = '';
    this.shipment = null;
    this.events = [];

    this.api.trackByNumber(code).subscribe({
      next: (s) => {
        this.shipment = s;
        this.loading = false;
        if (s.id) {
          this.api.getTrackingEvents(s.id).subscribe((ev) => (this.events = ev));
        }
      },
      error: () => {
        this.loading = false;
        this.error = `No shipment found with tracking number "${code}".`;
      }
    });
  }
}
