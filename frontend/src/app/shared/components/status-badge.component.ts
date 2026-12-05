import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="tf-badge" [ngClass]="badgeClass">
      <span class="tf-badge-dot"></span>
      <span>{{ label }}</span>
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status = '';

  get label(): string {
    return this.status.replace(/_/g, ' ');
  }

  get badgeClass(): string {
    switch (this.status) {
      case 'DELIVERED':
      case 'AVAILABLE':
        return 'bg-success-subtle text-success border border-success-subtle';
      case 'IN_TRANSIT':
      case 'ON_ROUTE':
      case 'OUT_FOR_DELIVERY':
        return 'bg-primary-subtle text-primary border border-primary-subtle';
      case 'AT_HUB':
      case 'CREATED':
      case 'STANDARD':
        return 'bg-secondary-subtle text-secondary border border-secondary-subtle';
      case 'DELAYED':
      case 'EXPRESS':
        return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
      case 'CANCELLED':
      case 'OFF_DUTY':
      case 'CRITICAL':
        return 'bg-danger-subtle text-danger border border-danger-subtle';
      default:
        return 'bg-light text-dark border';
    }
  }
}
