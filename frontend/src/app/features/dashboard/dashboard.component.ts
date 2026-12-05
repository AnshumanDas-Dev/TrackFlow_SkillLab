import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TrackFlowApiService } from '../../core/services/trackflow-api.service';
import { DashboardStats, Shipment } from '../../core/models/trackflow.models';
import { StatusBadgeComponent } from '../../shared/components/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, StatusBadgeComponent],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  overdueShipments: Shipment[] = [];
  recentShipments: Shipment[] = [];
  loading = true;
  error = '';

  constructor(private api: TrackFlowApiService) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = '';
    this.api.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Unable to load dashboard statistics. Ensure the Spring Boot backend is running.';
        this.loading = false;
      }
    });

    this.api.getOverdueShipments().subscribe({
      next: (data) => (this.overdueShipments = data),
      error: () => {}
    });

    this.api.getShipments().subscribe({
      next: (data) => (this.recentShipments = data.slice(0, 5)),
      error: () => {}
    });
  }
}
