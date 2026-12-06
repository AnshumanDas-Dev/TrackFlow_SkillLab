import { AfterViewInit, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import * as L from 'leaflet';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { MapService } from '../../core/services/map.service';
import { Hub } from '../../core/models/trackflow.models';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-hubs',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, LucideAngularModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
      <div>
        <h1 class="tf-page-title mb-1">Logistics Hubs</h1>
        <p class="tf-page-subtitle mb-0">Manage regional sortation and distribution centers</p>
      </div>
      <button class="btn btn-primary btn-sm d-flex align-items-center gap-1" (click)="openForm()">
        <lucide-icon name="plus" [size]="15"></lucide-icon>
        <span>Add Hub</span>
      </button>
    </div>

    @if (errorMsg) {
      <div class="alert alert-danger alert-dismissible fade show small">
        {{ errorMsg }}
        <button type="button" class="btn-close" (click)="errorMsg = ''"></button>
      </div>
    }

    <div class="tf-card p-3 mb-3">
      <div class="input-group input-group-sm" style="max-width: 320px;">
        <span class="input-group-text bg-white"><lucide-icon name="search" [size]="14"></lucide-icon></span>
        <input type="text" class="form-control" placeholder="Search hub code, name, or city..."
               [(ngModel)]="searchTerm" (ngModelChange)="loadHubs()">
      </div>
    </div>

    @if (showForm) {
      <div class="tf-card p-4 mb-4 border-primary-subtle">
        <h6 class="fw-semibold mb-3">{{ editingId ? 'Edit Hub' : 'New Hub' }}</h6>
        <form [formGroup]="form" (ngSubmit)="save()">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label small fw-medium">Hub Code *</label>
              <input type="text" class="form-control form-control-sm" formControlName="hubCode" placeholder="e.g., BLR-HUB-01">
            </div>
            <div class="col-md-5">
              <label class="form-label small fw-medium">Hub Name *</label>
              <input type="text" class="form-control form-control-sm" formControlName="name">
            </div>
            <div class="col-md-4">
              <label class="form-label small fw-medium">City *</label>
              <input type="text" class="form-control form-control-sm" formControlName="city">
            </div>
            <div class="col-md-5">
              <label class="form-label small fw-medium">Address *</label>
              <input type="text" class="form-control form-control-sm" formControlName="address">
            </div>
            <div class="col-md-2">
              <label class="form-label small fw-medium">Capacity *</label>
              <input type="number" class="form-control form-control-sm" formControlName="capacity">
            </div>
            <div class="col-md-3">
              <label class="form-label small fw-medium">Manager Name *</label>
              <input type="text" class="form-control form-control-sm" formControlName="managerName">
            </div>
            <div class="col-md-2">
              <label class="form-label small fw-medium">Contact Phone *</label>
              <input type="text" class="form-control form-control-sm" formControlName="contactPhone">
            </div>
          </div>
          <div class="mt-3 d-flex gap-2">
            <button type="submit" class="btn btn-primary btn-sm" [disabled]="form.invalid || saving">
              {{ saving ? 'Saving...' : 'Save Hub' }}
            </button>
            <button type="button" class="btn btn-light btn-sm" (click)="showForm = false">Cancel</button>
          </div>
        </form>
      </div>
    }

    <!-- Interactive Hubs Map -->
    <div class="tf-card p-3 mb-3">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h6 class="fw-semibold mb-0">Hub Network Map</h6>
        <small class="text-secondary">Click any marker to view hub details</small>
      </div>
      <div id="hubs-map" style="height: 300px; border-radius: 8px; z-index: 1;"></div>
    </div>

    <div class="tf-card">
      @if (loading) {
        <div class="p-4 text-center text-secondary small">Loading hubs...</div>
      } @else if (hubs.length === 0) {
        <div class="p-5 text-center text-secondary small">No hubs found.</div>
      } @else {
        <div class="table-responsive">
          <table class="table tf-table mb-0">
            <thead>
              <tr>
                <th>Code</th>
                <th>Hub Name</th>
                <th>City</th>
                <th>Capacity</th>
                <th>Manager</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (h of hubs; track h.id) {
                <tr>
                  <td class="fw-semibold tf-mono">{{ h.hubCode }}</td>
                  <td>{{ h.name }}</td>
                  <td class="small">{{ h.city }}</td>
                  <td class="small">{{ h.capacity | number }}</td>
                  <td class="small text-secondary">{{ h.managerName }} ({{ h.contactPhone }})</td>
                  <td class="text-end">
                    <button class="btn btn-sm btn-light me-1" (click)="openForm(h)">
                      <lucide-icon name="pencil" [size]="14"></lucide-icon>
                    </button>
                    <button class="btn btn-sm btn-light text-danger" (click)="deleteTargetId = h.id!">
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
      title="Delete Hub"
      message="Are you sure you want to delete this hub? Hubs linked to shipments cannot be deleted."
      (confirmed)="executeDelete()"
      (cancelled)="deleteTargetId = null">
    </app-confirm-dialog>
  `
})
export class HubsComponent implements OnInit, AfterViewInit, OnDestroy {
  hubs: Hub[] = [];
  searchTerm = '';
  loading = true;
  showForm = false;
  saving = false;
  editingId: number | null = null;
  deleteTargetId: number | null = null;
  errorMsg = '';
  form: FormGroup;
  private map: L.Map | null = null;
  private markersLayer = L.layerGroup();

  constructor(
    private api: TrackFlowApiService,
    private mapService: MapService,
    private fb: FormBuilder
  ) {
    this.form = this.fb.group({
      hubCode: ['', Validators.required],
      name: ['', Validators.required],
      city: ['', Validators.required],
      address: ['', Validators.required],
      capacity: [1000, [Validators.required, Validators.min(1)]],
      managerName: ['', Validators.required],
      contactPhone: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadHubs();
  }

  ngAfterViewInit(): void {
    this.map = L.map('hubs-map').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(this.map);
    this.markersLayer.addTo(this.map);
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  loadHubs(): void {
    this.loading = true;
    this.api.getHubs(this.searchTerm).subscribe({
      next: (data) => {
        this.hubs = data;
        this.loading = false;
        this.plotHubsOnMap();
      },
      error: () => {
        this.errorMsg = 'Failed to load hubs.';
        this.loading = false;
      }
    });
  }

  private plotHubsOnMap(): void {
    if (!this.map || this.hubs.length === 0) return;
    this.markersLayer.clearLayers();
    const requests = this.hubs.map((h) =>
      this.mapService.geocode(`${h.address}, ${h.city}`).pipe(
        switchMap((pt) => (pt ? of(pt) : this.mapService.geocode(h.city)))
      )
    );
    forkJoin(requests).subscribe((points) => {
      const bounds: L.LatLngTuple[] = [];
      points.forEach((pt, idx) => {
        const hub = this.hubs[idx];
        if (pt) {
          const coords: L.LatLngTuple = [pt.lat, pt.lon];
          bounds.push(coords);
          const marker = L.circleMarker(coords, {
            radius: 10,
            fillColor: '#1d4ed8',
            color: '#ffffff',
            weight: 2.5,
            fillOpacity: 0.95
          });
          marker
            .bindTooltip(`${hub.hubCode} — ${hub.name}`)
            .bindPopup(`<strong>${hub.hubCode} — ${hub.name}</strong><br><small>${hub.address}, ${hub.city}</small>`)
            .on('click', () => marker.openPopup())
            .addTo(this.markersLayer);
        }
      });
      if (bounds.length > 0 && this.map) {
        this.map.fitBounds(bounds, { padding: [30, 30], maxZoom: 12 });
      }
    });
  }

  openForm(hub?: Hub): void {
    this.errorMsg = '';
    if (hub) {
      this.editingId = hub.id!;
      this.form.patchValue(hub);
    } else {
      this.editingId = null;
      this.form.reset({ capacity: 1000 });
    }
    this.showForm = true;
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const payload: Hub = this.form.value;
    const req = this.editingId
      ? this.api.updateHub(this.editingId, payload)
      : this.api.createHub(payload);

    req.subscribe({
      next: () => {
        this.saving = false;
        this.showForm = false;
        this.loadHubs();
      },
      error: (err) => {
        this.saving = false;
        this.errorMsg = err?.error?.message || 'Failed to save hub.';
      }
    });
  }

  executeDelete(): void {
    if (this.deleteTargetId === null) return;
    this.api.deleteHub(this.deleteTargetId).subscribe({
      next: () => {
        this.deleteTargetId = null;
        this.loadHubs();
      },
      error: (err) => {
        this.deleteTargetId = null;
        this.errorMsg = err?.error?.message || 'Cannot delete hub.';
      }
    });
  }
}
