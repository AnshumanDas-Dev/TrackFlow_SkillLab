import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { AddressSuggestion, MapService } from '../../core/services/map.service';
import { Customer, Driver, Hub, PriorityLevel, Shipment, ShipmentRequest, ShipmentStatus } from '../../core/models/trackflow.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-shipments',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ReactiveFormsModule, LucideAngularModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h1 class="tf-page-title mb-1">Shipments</h1>
        <p class="tf-page-subtitle mb-0">Register, assign, filter, and export shipments</p>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1" (click)="exportCsv()">
          <lucide-icon name="download" [size]="15"></lucide-icon>
          <span>Export CSV</span>
        </button>
        <button class="btn btn-primary btn-sm d-flex align-items-center gap-1" (click)="openForm()">
          <lucide-icon name="plus" [size]="15"></lucide-icon>
          <span>New Shipment</span>
        </button>
      </div>
    </div>

    @if (errorMsg) {
      <div class="alert alert-danger alert-dismissible fade show small">
        {{ errorMsg }}
        <button type="button" class="btn-close" (click)="errorMsg = ''"></button>
      </div>
    }

    <!-- Filters -->
    <div class="tf-card p-3 mb-3 d-flex flex-wrap gap-2">
      <div class="input-group input-group-sm" style="max-width: 260px;">
        <span class="input-group-text bg-white"><lucide-icon name="search" [size]="14"></lucide-icon></span>
        <input type="text" class="form-control" placeholder="Tracking #, recipient, customer..."
               [(ngModel)]="searchTerm" (ngModelChange)="loadShipments()">
      </div>
      <select class="form-select form-select-sm" style="max-width: 170px;"
              [(ngModel)]="statusFilter" (ngModelChange)="loadShipments()">
        <option value="">All Statuses</option>
        <option value="CREATED">Created</option>
        <option value="IN_TRANSIT">In Transit</option>
        <option value="AT_HUB">At Hub</option>
        <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
        <option value="DELIVERED">Delivered</option>
        <option value="DELAYED">Delayed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
      <select class="form-select form-select-sm" style="max-width: 150px;"
              [(ngModel)]="priorityFilter" (ngModelChange)="loadShipments()">
        <option value="">All Priorities</option>
        <option value="STANDARD">Standard</option>
        <option value="EXPRESS">Express</option>
        <option value="CRITICAL">Critical</option>
      </select>
    </div>

    <!-- Create / Edit Form -->
    @if (showForm) {
      <div class="tf-card p-4 mb-4 border-primary-subtle">
        <h6 class="fw-semibold mb-3">{{ editingId ? 'Edit Shipment' : 'Register New Shipment' }}</h6>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label small fw-medium">Customer *</label>
              <select class="form-select form-select-sm" formControlName="customerId">
                <option [ngValue]="null">Select customer...</option>
                @for (c of customers; track c.id) {
                  <option [ngValue]="c.id">{{ c.name }} ({{ c.city }})</option>
                }
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Origin Hub *</label>
              <select class="form-select form-select-sm" formControlName="originHubId">
                <option [ngValue]="null">Select origin hub...</option>
                @for (h of hubs; track h.id) {
                  <option [ngValue]="h.id">{{ h.hubCode }} - {{ h.name }}</option>
                }
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Destination Hub *</label>
              <select class="form-select form-select-sm" formControlName="destinationHubId">
                <option [ngValue]="null">Select destination hub...</option>
                @for (h of hubs; track h.id) {
                  <option [ngValue]="h.id">{{ h.hubCode }} - {{ h.name }}</option>
                }
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Assigned Driver</label>
              <select class="form-select form-select-sm" formControlName="driverId">
                <option [ngValue]="null">Unassigned</option>
                @for (d of drivers; track d.id) {
                  <option [ngValue]="d.id">{{ d.fullName }} ({{ d.vehiclePlate }})</option>
                }
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Recipient Name *</label>
              <input type="text" class="form-control form-control-sm" formControlName="recipientName">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Recipient Phone *</label>
              <input type="text" class="form-control form-control-sm" formControlName="recipientPhone">
            </div>
            <div class="col-md-6 position-relative">
              <label class="form-label small fw-medium">Delivery Address *</label>
              <input type="text" class="form-control form-control-sm" formControlName="deliveryAddress"
                     placeholder="Start typing address..."
                     (input)="onAddressInput($any($event.target).value)">
              @if (addressSuggestions.length > 0) {
                <div class="list-group position-absolute w-100 shadow-sm" style="z-index: 1050; max-height: 200px; overflow-y: auto;">
                  @for (s of addressSuggestions; track s.displayName) {
                    <button type="button" class="list-group-item list-group-item-action small py-2"
                            (click)="selectAddress(s)">
                      {{ s.displayName }}
                    </button>
                  }
                </div>
              }
            </div>
            <div class="col-md-2">
              <label class="form-label small fw-medium">Weight (kg) *</label>
              <input type="number" step="0.01" class="form-control form-control-sm" formControlName="weightKg">
            </div>
            <div class="col-md-2">
              <label class="form-label small fw-medium">Priority *</label>
              <select class="form-select form-select-sm" formControlName="priority">
                <option value="STANDARD">STANDARD</option>
                <option value="EXPRESS">EXPRESS</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            <div class="col-md-2">
              <label class="form-label small fw-medium">Est. Delivery *</label>
              <input type="date" class="form-control form-control-sm" formControlName="estimatedDeliveryDate">
            </div>
            <div class="col-12">
              <label class="form-label small fw-medium">Notes</label>
              <input type="text" class="form-control form-control-sm" formControlName="notes" placeholder="Handling instructions...">
            </div>
          </div>
          <div class="mt-3 d-flex gap-2">
            <button type="submit" class="btn btn-primary btn-sm" [disabled]="form.invalid || saving">
              {{ saving ? 'Saving...' : 'Save Shipment' }}
            </button>
            <button type="button" class="btn btn-light btn-sm" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <!-- Table -->
    <div class="tf-card">
      @if (loading) {
        <div class="p-4 text-center text-secondary small">Loading shipments...</div>
      } @else if (shipments.length === 0) {
        <div class="p-5 text-center text-secondary small">No shipments match your filters.</div>
      } @else {
        <div class="table-responsive">
          <table class="table tf-table mb-0">
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Customer</th>
                <th>Recipient</th>
                <th>Route</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Est. Delivery</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of shipments; track s.id) {
                <tr>
                  <td>
                    <a [routerLink]="['/shipments', s.id]" class="fw-semibold text-decoration-none">
                      {{ s.trackingNumber }}
                    </a>
                    @if (s.overdue) {
                      <span class="badge bg-danger ms-1" style="font-size: 0.65rem;">OVERDUE</span>
                    }
                  </td>
                  <td class="small">{{ s.customer.name }}</td>
                  <td class="small">{{ s.recipientName }}</td>
                  <td class="small text-secondary">{{ s.originHub.hubCode }} → {{ s.destinationHub.hubCode }}</td>
                  <td><app-status-badge [status]="s.priority"></app-status-badge></td>
                  <td><app-status-badge [status]="s.status"></app-status-badge></td>
                  <td class="small" [class.text-danger]="s.overdue">{{ s.estimatedDeliveryDate }}</td>
                  <td class="text-end">
                    <a [routerLink]="['/shipments', s.id]" class="btn btn-sm btn-outline-primary me-1">Details</a>
                    <button class="btn btn-sm btn-light me-1" (click)="openForm(s)" title="Edit">
                      <lucide-icon name="pencil" [size]="14"></lucide-icon>
                    </button>
                    <button class="btn btn-sm btn-light text-danger" (click)="deleteTargetId = s.id!" title="Delete">
                      <lucide-icon name="trash-2" [size]="14"></lucide-icon>
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <app-confirm-dialog
      [visible]="deleteTargetId !== null"
      title="Delete Shipment"
      message="Are you sure you want to delete this shipment and its tracking history?"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTargetId = null">
    </app-confirm-dialog>
  `
})
export class ShipmentsComponent implements OnInit {
  shipments: Shipment[] = [];
  customers: Customer[] = [];
  drivers: Driver[] = [];
  hubs: Hub[] = [];

  searchTerm = '';
  statusFilter: ShipmentStatus | '' = '';
  priorityFilter: PriorityLevel | '' = '';

  loading = true;
  showForm = false;
  saving = false;
  editingId: number | null = null;
  deleteTargetId: number | null = null;
  errorMsg = '';
  addressSuggestions: AddressSuggestion[] = [];
  private addressTimer: any;
  form: FormGroup;

  constructor(
    private api: TrackFlowApiService,
    private mapService: MapService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      customerId: [null, Validators.required],
      driverId: [null],
      originHubId: [null, Validators.required],
      destinationHubId: [null, Validators.required],
      recipientName: ['', Validators.required],
      recipientPhone: ['', Validators.required],
      deliveryAddress: ['', Validators.required],
      weightKg: [1.0, [Validators.required, Validators.min(0.01)]],
      priority: ['STANDARD', Validators.required],
      estimatedDeliveryDate: ['', Validators.required],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadShipments();
    this.api.getCustomers().subscribe((d) => (this.customers = d));
    this.api.getDrivers().subscribe((d) => (this.drivers = d));
    this.api.getHubs().subscribe((d) => (this.hubs = d));
  }

  loadShipments(): void {
    this.loading = true;
    this.api.getShipments(this.searchTerm, this.statusFilter, this.priorityFilter).subscribe({
      next: (data) => {
        this.shipments = data;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load shipments.';
        this.loading = false;
      }
    });
  }

  openForm(shipment?: Shipment): void {
    this.errorMsg = '';
    if (shipment) {
      this.editingId = shipment.id!;
      this.form.patchValue({
        customerId: shipment.customer.id,
        driverId: shipment.driver?.id ?? null,
        originHubId: shipment.originHub.id,
        destinationHubId: shipment.destinationHub.id,
        recipientName: shipment.recipientName,
        recipientPhone: shipment.recipientPhone,
        deliveryAddress: shipment.deliveryAddress,
        weightKg: shipment.weightKg,
        priority: shipment.priority,
        estimatedDeliveryDate: shipment.estimatedDeliveryDate,
        notes: shipment.notes || ''
      });
    } else {
      this.editingId = null;
      this.form.reset({ priority: 'STANDARD', weightKg: 1.0 });
    }
    this.showForm = true;
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const payload: ShipmentRequest = this.form.value;
    const req = this.editingId
      ? this.api.updateShipment(this.editingId, payload)
      : this.api.createShipment(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.loadShipments();
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Failed to save shipment.';
      }
    });
  }

  executeDelete(): void {
    if (this.deleteTargetId === null) return;
    this.api.deleteShipment(this.deleteTargetId).subscribe({
      next: () => {
        this.deleteTargetId = null;
        this.loadShipments();
      },
      error: (err) => {
        this.deleteTargetId = null;
        this.errorMsg = err?.error?.message || 'Failed to delete shipment.';
      }
    });
  }

  onAddressInput(query: string): void {
    clearTimeout(this.addressTimer);
    if (!query || query.trim().length < 3) {
      this.addressSuggestions = [];
      return;
    }
    this.addressTimer = setTimeout(() => {
      this.mapService.suggestAddresses(query).subscribe((list) => {
        this.addressSuggestions = list;
      });
    }, 350);
  }

  selectAddress(suggestion: AddressSuggestion): void {
    this.form.patchValue({ deliveryAddress: suggestion.displayName });
    this.addressSuggestions = [];
  }

  exportCsv(): void {
    this.api.exportShipmentsCsv().subscribe((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'trackflow-shipments.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
