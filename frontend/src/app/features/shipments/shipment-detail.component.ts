import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import * as L from 'leaflet';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { MapService } from '../../core/services/map.service';
import { Hub, Shipment, TrackingEvent } from '../../core/models/trackflow.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-shipment-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, LucideAngularModule, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-4 no-print">
      <div class="d-flex align-items-center gap-2">
        <a routerLink="/shipments" class="btn btn-sm btn-light border d-inline-flex align-items-center gap-1">
          <lucide-icon name="arrow-left" [size]="14"></lucide-icon>
          <span>Back</span>
        </a>
        <h1 class="tf-page-title mb-0">Shipment Details</h1>
      </div>
      <button class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1" (click)="printReceipt()">
        <lucide-icon name="printer" [size]="15"></lucide-icon>
        <span>Print Receipt</span>
      </button>
    </div>

    @if (loading) {
      <div class="tf-card p-5 text-center text-secondary small">Loading shipment...</div>
    } @else if (shipment) {
      <div class="row g-4">
        <!-- Printable Receipt / Summary -->
        <div class="col-lg-7">
          <div class="tf-card p-4">
            <div class="d-flex justify-content-between align-items-start border-bottom pb-3 mb-3">
              <div>
                <div class="text-secondary small">TRACKING NUMBER</div>
                <h5 class="fw-bold mb-0">{{ shipment.trackingNumber }}</h5>
              </div>
              <div class="text-end">
                <app-status-badge [status]="shipment.status"></app-status-badge>
                @if (shipment.overdue) {
                  <span class="badge bg-danger ms-1">OVERDUE</span>
                }
              </div>
            </div>

            <div class="row g-3 small">
              <div class="col-sm-6">
                <div class="text-secondary">Sender (Customer)</div>
                <div class="fw-semibold">{{ shipment.customer.name }}</div>
                <div class="text-muted">{{ shipment.customer.phone }} · {{ shipment.customer.city }}</div>
              </div>
              <div class="col-sm-6">
                <div class="text-secondary">Recipient</div>
                <div class="fw-semibold">{{ shipment.recipientName }}</div>
                <div class="text-muted">{{ shipment.recipientPhone }}</div>
                <div class="text-muted">{{ shipment.deliveryAddress }}</div>
              </div>
              <div class="col-sm-6">
                <div class="text-secondary">Origin Hub</div>
                <div class="fw-medium">{{ shipment.originHub.hubCode }} — {{ shipment.originHub.name }}</div>
              </div>
              <div class="col-sm-6">
                <div class="text-secondary">Destination Hub</div>
                <div class="fw-medium">{{ shipment.destinationHub.hubCode }} — {{ shipment.destinationHub.name }}</div>
              </div>
              <div class="col-sm-4">
                <div class="text-secondary">Weight</div>
                <div class="fw-medium">{{ shipment.weightKg }} kg</div>
              </div>
              <div class="col-sm-4">
                <div class="text-secondary">Priority</div>
                <app-status-badge [status]="shipment.priority"></app-status-badge>
              </div>
              <div class="col-sm-4">
                <div class="text-secondary">Est. Delivery</div>
                <div class="fw-medium">{{ shipment.estimatedDeliveryDate }}</div>
              </div>
              <div class="col-sm-6">
                <div class="text-secondary">Assigned Driver</div>
                <div class="fw-medium">{{ shipment.driver ? shipment.driver.fullName + ' (' + shipment.driver.vehiclePlate + ')' : 'Unassigned' }}</div>
              </div>
              @if (shipment.notes) {
                <div class="col-12">
                  <div class="text-secondary">Notes</div>
                  <div>{{ shipment.notes }}</div>
                </div>
              }
            </div>
          </div>

          <!-- Add Tracking Event Form -->
          <div class="tf-card p-4 mt-4 no-print">
            <h6 class="fw-semibold mb-3">Add Tracking Event</h6>
            @if (eventError) {
              <div class="alert alert-danger small">{{ eventError }}</div>
            }
            <form [formGroup]="eventForm" (ngSubmit)="addEvent()">
              <div class="row g-3">
                <div class="col-md-6">
                  <label class="form-label small fw-medium">New Status *</label>
                  <select class="form-select form-select-sm" formControlName="status">
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="AT_HUB">At Hub</option>
                    <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="DELAYED">Delayed</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label small fw-medium">Hub (Optional)</label>
                  <select class="form-select form-select-sm" formControlName="hubId">
                    <option [ngValue]="null">None / In Transit</option>
                    @for (h of hubs; track h.id) {
                      <option [ngValue]="h.id">{{ h.hubCode }} - {{ h.name }}</option>
                    }
                  </select>
                </div>
                <div class="col-12">
                  <label class="form-label small fw-medium">Location *</label>
                  <input type="text" class="form-control form-control-sm" formControlName="location" placeholder="e.g., Bengaluru Central Hub">
                </div>
                <div class="col-12">
                  <label class="form-label small fw-medium">Remarks</label>
                  <input type="text" class="form-control form-control-sm" formControlName="remarks" placeholder="Optional checkpoint notes...">
                </div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm mt-3" [disabled]="eventForm.invalid || submittingEvent">
                {{ submittingEvent ? 'Updating...' : 'Record Event & Update Status' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Tracking Timeline & Route Map -->
        <div class="col-lg-5">
          <div class="tf-card p-3 mb-4 no-print">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-semibold mb-0">Route Map</h6>
              <small class="text-secondary">Origin → Destination</small>
            </div>
            @if (mapError) {
              <div class="alert alert-warning small py-2 mb-2">{{ mapError }}</div>
            }
            <div id="shipment-route-map" style="height: 240px; border-radius: 8px; z-index: 1;"></div>
          </div>

          <div class="tf-card p-4">
            <h6 class="fw-semibold mb-3">Tracking Timeline</h6>
            @if (events.length === 0) {
              <div class="text-secondary small">No tracking events recorded yet.</div>
            } @else {
              <div class="mt-2">
                @for (e of events; track e.id) {
                  <div class="tf-timeline-item">
                    <span class="tf-timeline-dot"></span>
                    <div class="d-flex justify-content-between align-items-center">
                      <app-status-badge [status]="e.status"></app-status-badge>
                      <small class="text-muted" style="font-size: 0.72rem;">{{ e.eventTime | date:'short' }}</small>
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
        </div>
      </div>
    }
  `
})
export class ShipmentDetailComponent implements OnInit, OnDestroy {
  shipment: Shipment | null = null;
  events: TrackingEvent[] = [];
  hubs: Hub[] = [];
  loading = true;
  submittingEvent = false;
  eventError = '';
  mapError = '';
  eventForm: FormGroup;
  private map: L.Map | null = null;

  constructor(
    private route: ActivatedRoute,
    private api: TrackFlowApiService,
    private mapService: MapService,
    private fb: FormBuilder
  ) {
    this.eventForm = this.fb.group({
      status: ['IN_TRANSIT', Validators.required],
      hubId: [null],
      location: ['', Validators.required],
      remarks: ['']
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadData(id);
    this.api.getHubs().subscribe((h) => (this.hubs = h));
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  loadData(id: number): void {
    this.loading = true;
    this.api.getShipmentById(id).subscribe({
      next: (s) => {
        this.shipment = s;
        this.loading = false;
        setTimeout(() => this.initRouteMap(s), 0);
      },
      error: () => (this.loading = false)
    });
    this.api.getTrackingEvents(id).subscribe((e) => (this.events = e));
  }

  private initRouteMap(s: Shipment): void {
    const el = document.getElementById('shipment-route-map');
    if (!el) return;
    this.map?.remove();
    this.map = L.map(el).setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);

    const origin$ = this.mapService.geocode(`${s.originHub.address}, ${s.originHub.city}`).pipe(
      switchMap((pt) => (pt ? of(pt) : this.mapService.geocode(s.originHub.city)))
    );

    const dest$ = this.mapService.geocode(s.deliveryAddress).pipe(
      switchMap((pt) => (pt ? of(pt) : this.mapService.geocode(`${s.destinationHub.address}, ${s.destinationHub.city}`))),
      switchMap((pt) => (pt ? of(pt) : this.mapService.geocode(s.destinationHub.city)))
    );

    forkJoin([origin$, dest$]).subscribe(([originPt, destPt]) => {
      if (!originPt || !destPt) {
        this.mapError = 'Unable to geocode one or both addresses for route display.';
        return;
      }
      this.mapError = '';
      const oCoords: L.LatLngExpression = [originPt.lat, originPt.lon];
      const dCoords: L.LatLngExpression = [destPt.lat, destPt.lon];

      L.circleMarker(oCoords, { radius: 8, fillColor: '#1d4ed8', color: '#fff', weight: 2, fillOpacity: 0.9 })
        .bindPopup(`<strong>Origin: ${s.originHub.hubCode}</strong><br><small>${s.originHub.name}</small>`)
        .addTo(this.map!);

      L.circleMarker(dCoords, { radius: 8, fillColor: '#16a34a', color: '#fff', weight: 2, fillOpacity: 0.9 })
        .bindPopup(`<strong>Destination</strong><br><small>${s.deliveryAddress}</small>`)
        .addTo(this.map!);

      this.mapService.getRoute(originPt, destPt).subscribe((routeCoords) => {
        if (routeCoords.length > 0 && this.map) {
          const line = L.polyline(routeCoords, { color: '#1d4ed8', weight: 4, opacity: 0.8 }).addTo(this.map);
          this.map.fitBounds(line.getBounds(), { padding: [30, 30] });
        } else if (this.map) {
          this.map.fitBounds([oCoords, dCoords], { padding: [30, 30] });
        }
      });
    });
  }

  addEvent(): void {
    if (!this.shipment?.id || this.eventForm.invalid) return;
    this.submittingEvent = true;
    this.eventError = '';
    this.api.addTrackingEvent({
      shipmentId: this.shipment.id,
      ...this.eventForm.value
    }).subscribe({
      next: () => {
        this.submittingEvent = false;
        this.eventForm.reset({ status: 'IN_TRANSIT', hubId: null });
        this.loadData(this.shipment!.id!);
      },
      error: (err) => {
        this.submittingEvent = false;
        this.eventError = err?.error?.message || 'Failed to add tracking event.';
      }
    });
  }

  printReceipt(): void {
    window.print();
  }
}
