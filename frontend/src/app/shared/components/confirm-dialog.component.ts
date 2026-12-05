import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    @if (visible) {
      <div class="modal d-block" tabindex="-1" style="background: rgba(11, 17, 32, 0.55); backdrop-filter: blur(2px);">
        <div class="modal-dialog modal-dialog-centered modal-sm">
          <div class="modal-content border rounded-3" style="border-color: var(--tf-border) !important; box-shadow: 0 4px 12px rgba(16, 27, 50, 0.08);">
            <div class="modal-body p-4 text-center">
              <div class="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-circle bg-danger-subtle text-danger"
                   style="width: 44px; height: 44px;">
                <lucide-icon name="alert-triangle" [size]="20"></lucide-icon>
              </div>
              <h6 class="fw-bold mb-2">{{ title }}</h6>
              <p class="text-secondary small mb-4">{{ message }}</p>
              <div class="d-flex gap-2 justify-content-center">
                <button type="button" class="btn btn-sm btn-light border px-3" (click)="cancelled.emit()">Cancel</button>
                <button type="button" class="btn btn-sm btn-danger px-3" (click)="confirmed.emit()">Delete</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirm Action';
  @Input() message = 'Are you sure you want to proceed?';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}
