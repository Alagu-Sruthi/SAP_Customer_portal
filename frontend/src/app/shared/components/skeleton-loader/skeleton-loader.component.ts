import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="skeleton-wrap">
      <div *ngFor="let r of rows" class="skeleton-row">
        <div class="skeleton" [style.width]="r.w" [style.height]="r.h"></div>
      </div>
    </div>
  `,
  styles: [`
    .skeleton-wrap { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
    .skeleton-row  { display: flex; }
  `]
})
export class SkeletonLoaderComponent {
  @Input() count = 5;
  get rows() {
    const widths = ['100%','85%','92%','78%','95%','88%','70%'];
    return Array.from({ length: this.count }, (_, i) => ({
      w: widths[i % widths.length],
      h: '18px'
    }));
  }
}
