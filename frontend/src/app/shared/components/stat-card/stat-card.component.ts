import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card" [class.stat-card--loading]="loading">
      <div class="stat-icon" [style.background]="iconBg">
        <span class="material-icons">{{icon}}</span>
      </div>
      <div class="stat-body" style="overflow: hidden; width: 100%;">
        <div class="stat-label">{{label}}</div>
        <div class="stat-value" *ngIf="!loading" [title]="value">{{value}}</div>
        <div class="skeleton" style="height:28px;width:80%;margin-top:6px" *ngIf="loading"></div>
        <div class="stat-sub" *ngIf="sub && !loading">{{sub}}</div>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--surface);
      border-radius: var(--radius);
      border: 1px solid var(--border);
      box-shadow: var(--shadow);
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }
    .stat-icon {
      width: 52px; height: 52px; border-radius: 14px;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .stat-icon .material-icons { color: #fff; font-size: 26px; }
    .stat-label { font-size: 0.78rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
    .stat-value { font-size: 1.6rem; font-weight: 700; color: var(--text-primary); line-height: 1.2; margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .stat-sub   { font-size: 0.78rem; color: var(--text-secondary); margin-top: 4px; }
  `]
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() icon = 'bar_chart';
  @Input() iconBg = 'linear-gradient(135deg,#5c6bc0,#3949ab)';
  @Input() sub = '';
  @Input() loading = false;
}
