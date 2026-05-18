import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatTooltipModule],
  template: `
    <header class="navbar">
      <div class="navbar-left">
        <button class="icon-btn" (click)="toggleSidebar()" matTooltip="Toggle sidebar">
          <span class="material-icons">{{collapsed ? 'menu_open' : 'menu'}}</span>
        </button>
        <div class="breadcrumb">
          <span class="material-icons bread-icon">{{pageIcon}}</span>
          <span class="page-name">{{pageTitle}}</span>
        </div>
      </div>
      <div class="navbar-right">
        <button class="icon-btn" (click)="toggleTheme()" [matTooltip]="(isDark$ | async) ? 'Light Mode' : 'Dark Mode'">
          <span class="material-icons">{{(isDark$ | async) ? 'light_mode' : 'dark_mode'}}</span>
        </button>
        <div class="user-chip">
          <div class="avatar">{{initial}}</div>
          <div class="user-info" *ngIf="user">
            <div class="user-name">{{user.username}}</div>
            <div class="user-id">ID: {{user.customerId}}</div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      height: 64px; padding: 0 24px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      box-shadow: var(--shadow);
      position: sticky; top: 0; z-index: 50;
    }
    .navbar-left, .navbar-right { display: flex; align-items: center; gap: 12px; }

    .icon-btn {
      width: 38px; height: 38px; border-radius: 10px;
      background: transparent; border: 1px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      cursor: pointer; color: var(--text-secondary); transition: all 0.15s;
    }
    .icon-btn:hover { background: var(--primary-light); color: var(--primary); border-color: var(--primary); }
    .icon-btn .material-icons { font-size: 20px; }

    .breadcrumb { display: flex; align-items: center; gap: 8px; }
    .bread-icon { font-size: 20px; color: var(--primary); }
    .page-name  { font-size: 1rem; font-weight: 600; color: var(--text-primary); }

    .user-chip {
      display: flex; align-items: center; gap: 10px;
      padding: 6px 12px; border-radius: 24px;
      background: var(--surface-2); border: 1px solid var(--border);
    }
    .avatar {
      width: 32px; height: 32px; border-radius: 50%;
      background: linear-gradient(135deg, #5c6bc0, #26c6da);
      color: #fff; font-weight: 700; font-size: 0.875rem;
      display: flex; align-items: center; justify-content: center;
    }
    .user-name { font-size: 0.8rem; font-weight: 600; color: var(--text-primary); }
    .user-id   { font-size: 0.7rem; color: var(--text-muted); }
  `]
})
export class NavbarComponent {
  @Input() collapsed = false;
  @Input() pageTitle = 'Dashboard';
  @Input() pageIcon  = 'dashboard';
  @Output() collapsedChange = new EventEmitter<boolean>();

  isDark$ = this.theme.isDark;
  user    = this.auth.getUser();
  get initial() { return (this.user?.username?.[0] || 'U').toUpperCase(); }

  constructor(private auth: AuthService, private theme: ThemeService) {}

  toggleSidebar() { this.collapsedChange.emit(!this.collapsed); }
  toggleTheme()   { this.theme.toggle(); }
}
