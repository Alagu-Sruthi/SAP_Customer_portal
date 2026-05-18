import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem { label: string; icon: string; route: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <div class="sidebar-header">
        <div class="logo-icon"><span class="material-icons">hub</span></div>
        <span class="logo-text" *ngIf="!collapsed">CustomerPortal</span>
      </div>

      <nav class="sidebar-nav">
        <a *ngFor="let item of navItems"
           [routerLink]="item.route"
           routerLinkActive="active"
           class="nav-item"
           [title]="collapsed ? item.label : ''">
          <span class="material-icons nav-icon">{{item.icon}}</span>
          <span class="nav-label" *ngIf="!collapsed">{{item.label}}</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <button class="nav-item logout-btn" (click)="logout()" [title]="collapsed ? 'Logout' : ''">
          <span class="material-icons nav-icon">logout</span>
          <span class="nav-label" *ngIf="!collapsed">Logout</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed; top: 0; left: 0; bottom: 0;
      width: 260px;
      background: var(--sidebar-bg);
      display: flex; flex-direction: column;
      transition: width 0.25s ease;
      z-index: 100;
      box-shadow: 4px 0 20px rgba(0,0,0,0.15);
    }
    .sidebar.collapsed { width: 68px; }

    .sidebar-header {
      display: flex; align-items: center; gap: 12px;
      padding: 22px 18px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .logo-icon {
      width: 36px; height: 36px; border-radius: 10px;
      background: linear-gradient(135deg, #5c6bc0, #26c6da);
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .logo-icon .material-icons { color: #fff; font-size: 20px; }
    .logo-text {
      font-size: 0.95rem; font-weight: 700;
      color: #fff; white-space: nowrap; overflow: hidden;
    }

    .sidebar-nav { flex: 1; padding: 12px 8px; overflow-y: auto; display: flex; flex-direction: column; gap: 2px; }

    .nav-item {
      display: flex; align-items: center; gap: 12px;
      padding: 10px 12px; border-radius: 10px;
      color: var(--sidebar-text);
      text-decoration: none; cursor: pointer;
      transition: background 0.15s, color 0.15s;
      white-space: nowrap; overflow: hidden;
      background: none; border: none; width: 100%; font-family: inherit; font-size: 0.875rem;
    }
    .nav-item:hover { background: rgba(255,255,255,0.08); color: #fff; }
    .nav-item.active { background: rgba(92,107,192,0.3); color: #fff; }
    .nav-item.active .nav-icon { color: var(--accent); }
    .nav-icon { font-size: 20px; flex-shrink: 0; }
    .nav-label { font-weight: 500; }

    .sidebar-footer {
      padding: 12px 8px;
      border-top: 1px solid rgba(255,255,255,0.08);
    }
    .logout-btn { color: #ef9a9a; }
    .logout-btn:hover { background: rgba(239,83,80,0.15); color: #ef5350; }

    .collapsed .nav-item { justify-content: center; padding: 10px; }
  `]
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() collapsedChange = new EventEmitter<boolean>();

  navItems: NavItem[] = [
    { label: 'Dashboard',    icon: 'dashboard',       route: '/dashboard' },
    { label: 'Profile',      icon: 'person',          route: '/profile' },
    { label: 'Sales Orders', icon: 'receipt_long',    route: '/sales-orders' },
    { label: 'Invoices',     icon: 'description',     route: '/invoices' },
    { label: 'Deliveries',   icon: 'local_shipping',  route: '/deliveries' },
    { label: 'Inquiries',    icon: 'help_outline',    route: '/inquiries' },
    { label: 'Memos',        icon: 'sticky_note_2',   route: '/memos' },
    { label: 'Forms',        icon: 'folder_open',     route: '/forms' },
  ];

  constructor(private auth: AuthService) {}
  logout() { this.auth.logout(); }
}
