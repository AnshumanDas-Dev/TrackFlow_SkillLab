import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { Customer } from '../../core/models/trackflow.models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h1 class="tf-page-title mb-1">Customers</h1>
        <p class="tf-page-subtitle mb-0">Manage shippers and business accounts</p>
      </div>
      <button class="btn btn-primary btn-sm d-flex align-items-center gap-1" (click)="openForm()">
        <lucide-icon name="plus" [size]="15"></lucide-icon>
        <span>Add Customer</span>
      </button>
    </div>

    @if (errorMsg) {
      <div class="alert alert-danger alert-dismissible fade show small">
        {{ errorMsg }}
        <button type="button" class="btn-close" (click)="errorMsg = ''"></button>
      </div>
    }

    <!-- Search -->
    <div class="tf-card p-3 mb-3">
      <div class="input-group input-group-sm" style="max-width: 360px;">
        <span class="input-group-text bg-white"><lucide-icon name="search" [size]="14"></lucide-icon></span>
        <input type="text" class="form-control" placeholder="Search by name, email, or city..."
               [(ngModel)]="searchTerm" (ngModelChange)="loadCustomers()">
      </div>
    </div>

    <!-- Form Modal -->
    @if (showForm) {
      <div class="tf-card p-4 mb-4 border-primary-subtle">
        <h6 class="fw-semibold mb-3">{{ editingId ? 'Edit Customer' : 'New Customer' }}</h6>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label small fw-medium">Full Name *</label>
              <input type="text" class="form-control form-control-sm" formControlName="name">
              @if (form.get('name')?.touched && form.get('name')?.invalid) {
                <div class="text-danger small mt-1">Name is required.</div>
              }
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Email *</label>
              <input type="email" class="form-control form-control-sm" formControlName="email">
              @if (form.get('email')?.touched && form.get('email')?.invalid) {
                <div class="text-danger small mt-1">Valid email is required.</div>
              }
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Phone *</label>
              <input type="text" class="form-control form-control-sm" formControlName="phone">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Company Name</label>
              <input type="text" class="form-control form-control-sm" formControlName="companyName">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">City *</label>
              <input type="text" class="form-control form-control-sm" formControlName="city">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">Address *</label>
              <input type="text" class="form-control form-control-sm" formControlName="address">
            </div>
          </div>
          <div class="mt-3 d-flex gap-2">
            <button type="submit" class="btn btn-primary btn-sm" [disabled]="form.invalid || saving">
              {{ saving ? 'Saving...' : 'Save Customer' }}
            </button>
            <button type="button" class="btn btn-light btn-sm" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <!-- Table -->
    <div class="tf-card">
      @if (loading) {
        <div class="p-4 text-center text-secondary small">Loading customers...</div>
      } @else if (customers.length === 0) {
        <div class="p-5 text-center text-secondary small">No customers found.</div>
      } @else {
        <div class="table-responsive">
          <table class="table tf-table mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Email</th>
                <th>Phone</th>
                <th>City</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of customers; track c.id) {
                <tr>
                  <td class="fw-medium">{{ c.name }}</td>
                  <td class="text-secondary small">{{ c.companyName || '—' }}</td>
                  <td class="small">{{ c.email }}</td>
                  <td class="small">{{ c.phone }}</td>
                  <td class="small">{{ c.city }}</td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-light me-1" (click)="openForm(c)" title="Edit">
                      <lucide-icon name="pencil" [size]="14"></lucide-icon>
                    </button>
                    <button class="btn btn-sm btn-light text-danger" (click)="confirmDelete(c.id!)" title="Delete">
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
      title="Delete Customer"
      message="Are you sure you want to delete this customer? Customers with active shipments cannot be deleted."
      (confirmed)="executeDelete()"
      (cancelled)="deleteTargetId = null">
    </app-confirm-dialog>
  `
})
export class CustomersComponent implements OnInit {
  customers: Customer[] = [];
  searchTerm = '';
  loading = true;
  showForm = false;
  saving = false;
  editingId: number | null = null;
  deleteTargetId: number | null = null;
  errorMsg = '';
  form: FormGroup;

  constructor(private api: TrackFlowApiService, private fb: FormBuilder) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      companyName: [''],
      city: ['', Validators.required],
      address: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.api.getCustomers(this.searchTerm).subscribe({
      next: (data) => {
        this.customers = data;
        this.loading = false;
      },
      error: () => {
        this.errorMsg = 'Failed to load customers.';
        this.loading = false;
      }
    });
  }

  openForm(customer?: Customer): void {
    this.errorMsg = '';
    if (customer) {
      this.editingId = customer.id!;
      this.form.patchValue(customer);
    } else {
      this.editingId = null;
      this.form.reset();
    }
    this.showForm = true;
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const payload: Customer = this.form.value;
    const req = this.editingId
      ? this.api.updateCustomer(this.editingId, payload)
      : this.api.createCustomer(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.loadCustomers();
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Failed to save customer.';
      }
    });
  }

  confirmDelete(id: number): void {
    this.deleteTargetId = id;
  }

  executeDelete(): void {
    if (this.deleteTargetId === null) return;
    this.api.deleteCustomer(this.deleteTargetId).subscribe({
      next: () => {
        this.deleteTargetId = null;
        this.loadCustomers();
      },
      error: (err) => {
        this.deleteTargetId = null;
        this.errorMsg = err?.error?.message || 'Cannot delete customer.';
      }
    });
  }
}
