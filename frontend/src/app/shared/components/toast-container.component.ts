import { Component, Injectable } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts: ToastMessage[] = [];
  private nextId = 1;

  show(text: string, type: 'success' | 'error' = 'success'): void {
    const id = this.nextId++;
    this.toasts.push({ id, type, text });
    setTimeout(() => this.dismiss(id), 3500);
  }

  dismiss(id: number): void {
    this.toasts = this.toasts.filter((t) => t.id !== id);
  }
}

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="position-fixed bottom-0 end-0 p-3 d-flex flex-column gap-2 no-print" style="z-index: 1080; max-width: 340px;">
      @for (t of toastService.toasts; track t.id) {
        <div class="alert mb-0 py-2 px-3 shadow-sm d-flex align-items-center justify-content-between gap-2 small"
             [ngClass]="t.type === 'success' ? 'alert-success' : 'alert-danger'">
          <span>{{ t.text }}</span>
          <button type="button" class="btn-close btn-close-sm" (click)="toastService.dismiss(t.id)"></button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  constructor(public toastService: ToastService) {}
}
