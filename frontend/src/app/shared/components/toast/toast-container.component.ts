import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let t of toasts" class="toast-item toast-{{t.type}}">
        <span class="material-icons toast-icon">{{icon(t.type)}}</span>
        <span>{{t.message}}</span>
      </div>
    </div>
  `,
  styles: [`
    .toast-icon { font-size: 18px; }
  `]
})
export class ToastContainerComponent implements OnInit, OnDestroy {
  toasts: Toast[] = [];
  private sub!: Subscription;
  constructor(private toastSvc: ToastService) {}

  ngOnInit() {
    this.sub = this.toastSvc.toasts$.subscribe(t => {
      this.toasts.push(t);
      setTimeout(() => this.toasts = this.toasts.filter(x => x.id !== t.id), 3500);
    });
  }
  ngOnDestroy() { this.sub.unsubscribe(); }

  icon(type: string): string {
    return { success: 'check_circle', error: 'error', warning: 'warning', info: 'info' }[type] || 'info';
  }
}
