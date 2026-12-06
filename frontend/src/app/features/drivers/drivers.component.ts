import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { Driver, DriverStatus } from '../../core/models/trackflow.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-drivers',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h1 class="tf-page-title mb-1">Drivers &amp; Fleet</h1>
        <p class="tf-page-subtitle mb-0">Manage delivery personnel and vehicle assignments</p>
      </div>
      <button class="btn btn-primary btn-sm d-flex align-items-center gap-1" (click)="openForm()">
        <lucide-icon name="plus" [size]="15"></lucide-icon>
        <span>Add Driver</span>
      </button>
    </div>

    @if (errorMsg) {
      <div class="alert alert-danger alert-dismissible fade show small">
        {{ errorMsg }}
        <button type="button" class="btn-close" (click)="errorMsg = ''"></button>
      </div>
    }

    <div class="tf-card p-3 mb-3 d-flex flex-wrap gap-2">
      <div class="input-group input-group-sm" style="max-width: 280px;">
        <span class="input-group-text bg-white"><lucide-icon name="search" [size]="14"></lucide-icon></span>
        <input type="text" class="form-control" placeholder="Search name or plate..."
               [(ngModel)]="searchTerm" (ngModelChange)="loadDrivers()">
      </div>
      <select class="form-select form-select-sm" style="max-width: 180px;"
              [(ngModel)]="statusFilter" (ngModelChange)="loadDrivers()">
        <option value="">All Statuses</option>
        <option value="AVAILABLE">Available</option>
        <option value="ON_ROUTE">On Route</option>
        <option value="OFF_DUTY">Off Duty</option>
      </select>
    </div>

    @if (showForm) {
      <div class="tf-card p-4 mb-4 border-primary-subtle">
        <h6 class="fw-semibold mb-3">{{ editingId ? 'Edit Driver' : 'New Driver' }}</h6>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label small fw-medium">Full Name *</label>
              <input type="text" class="form-control form-control-sm" formControlName="fullName">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Phone *</label>
              <input type="text" class="form-control form-control-sm" formControlName="phone">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">License Number *</label>
              <input type="text" class="form-control form-control-sm" formControlName="licenseNumber">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Vehicle Type *</label>
              <input type="text" class="form-control form-control-sm" formControlName="vehicleType" placeholder="e.g., Cargo Van">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Vehicle Plate *</label>
              <input type="text" class="form-control form-control-sm" formControlName="vehiclePlate">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Status *</label>
              <select class="form-select form-select-sm" formControlName="status">
                <option value="AVAILABLE">Available</option>
                <option value="ON_ROUTE">On Route</option>
                <option value="OFF_DUTY">Off Duty</option>
              </select>
            </div>
          </div>
          <div class="mt-3 d-flex gap-2">
            <button type="submit" class="btn btn-primary btn-sm" [disabled]="form.invalid || saving">
              {{ saving ? 'Saving...' : 'Save Driver' }}
            </button>
            <button type="button" class="btn btn-light btn-sm" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <div class="tf-card">
      @if (loading) {
        <div class="p-4 text-center text-secondary small">Loading drivers...</div>
      } @else if (drivers.length === 0) {
        <div class="p-5 text-center text-secondary small">No drivers found.</div>
      } @else {
        <div class="table-responsive">
          <table class="table tf-table mb-0">
            <thead>
              <tr>
                <th>Driver</th>
                <th>Phone</th>
                <th>License #</th>
                <th>Vehicle</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (d of drivers; track d.id) {
                <tr>
                  <td class="fw-medium">{{ d.fullName }}</td>
                  <td class="small">{{ d.phone }}</td>
                  <td class="small text-secondary tf-mono">{{ d.licenseNumber }}</td>
                  <td class="small">{{ d.vehicleType }} · <span class="fw-medium tf-mono">{{ d.vehiclePlate }}</span></td>
                  <td><app-status-badge [status]="d.status"></app-status-badge></td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-light me-1" (click)="openForm(d)" title="Edit driver" aria-label="Edit driver">
                      <lucide-icon name="pencil" [size]="14"></lucide-icon>
                    </button>
                    <button class="btn btn-sm btn-light text-danger" (click)="deleteTargetId = d.id!">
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
      title="Delete Driver"
      message="Are you sure you want to remove this driver?"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTargetId = null">
    </app-confirm-dialog>
  `
})
export class DriversComponent implements OnInit {
  drivers: Driver[] = [];
  searchTerm = '';
  statusFilter: DriverStatus | '' = '';
  loading = true;
  showForm = false;
  saving = false;
  editingId: number | null = null;
  deleteTargetId: number | null = null;
  errorMsg = '';
  form: FormGroup;

  constructor(private api: TrackFlowApiService, private fb: FormBuilder) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      phone: ['', Validators.required],
      licenseNumber: ['', Validators.required],
      vehicleType: ['', Validators.required],
      vehiclePlate: ['', Validators.required],
      status: ['AVAILABLE', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadDrivers();
  }

  loadDrivers(): void {
    this.loading = true;
    this.api.getDrivers(this.searchTerm, this.statusFilter).subscribe({
      next: (data) => {
        this.drivers = data;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load drivers.';
        this.loading = false;
      }
    });
  }

  openForm(driver?: Driver): void {
    this.errorMsg = '';
    if (driver) {
      this.editingId = driver.id!;
      this.form.patchValue(driver);
    } else {
      this.editingId = null;
      this.form.reset({ status: 'AVAILABLE' });
    }
    this.showForm = true;
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const payload: Driver = this.form.value;
    const req = this.editingId
      ? this.api.updateDriver(this.editingId, payload)
      : this.api.createDriver(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.loadDrivers();
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Failed to save driver.';
      }
    });
  }

  executeDelete(): void {
    if (this.deleteTargetId === null) return;
    this.api.deleteDriver(this.deleteTargetId).subscribe({
      next: () => {
        this.deleteTargetId = null;
        this.loadDrivers();
      },
      error: (err) => {
        this.deleteTargetId = null;
        this.errorMsg = err?.error?.message || 'Cannot delete driver.';
      }
    });
  }
}
