import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { ApiService } from '../../core/services/api.service';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    NavbarComponent,
    SkeletonLoaderComponent,
    MatDividerModule,
    MatIconModule
  ],
  template: `
    <div class="portal-layout">
      <app-sidebar [collapsed]="sidebarCollapsed"></app-sidebar>
      <div class="portal-content" [class.sidebar-collapsed]="sidebarCollapsed">
        <app-navbar
          [(collapsed)]="sidebarCollapsed"
          pageTitle="Customer Profile"
          pageIcon="person">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Profile Settings</h1>
              <p class="page-subtitle">Manage your account information and preferences.</p>
            </div>
          </div>

          <div class="profile-grid">
            <div class="card profile-main">
              <div class="profile-header-info">
                <div class="profile-avatar">
                  <span class="material-icons">person</span>
                </div>
                <div>
                  <h2>{{profile?.name || 'Loading...'}}</h2>
                  <p class="text-muted">Customer ID: {{profile?.customerId}}</p>
                </div>
              </div>

              <mat-divider style="margin: 24px 0;"></mat-divider>

              <app-skeleton-loader *ngIf="loading" [count]="6"></app-skeleton-loader>

              <div class="info-list" *ngIf="!loading">
                <div class="info-item">
                  <mat-icon>email</mat-icon>
                  <div>
                    <label>Email Address</label>
                    <p>{{profile?.email || 'N/A'}}</p>
                  </div>
                </div>
                <div class="info-item">
                  <mat-icon>phone</mat-icon>
                  <div>
                    <label>Phone Number</label>
                    <p>{{profile?.phone || 'N/A'}}</p>
                  </div>
                </div>
                <div class="info-item">
                  <mat-icon>location_on</mat-icon>
                  <div>
                    <label>Address</label>
                    <p>{{profile?.address}}<br>{{profile?.city}}, {{profile?.country}}</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="card profile-secondary">
              <h3>Account Summary</h3>
              <div class="summary-stats" *ngIf="!loading">
                <div class="summary-stat">
                  <span>Credit Limit</span>
                  <span class="value">{{profile?.creditLimit | currency:profile?.currency}}</span>
                </div>
                <div class="summary-stat">
                  <span>Payment Terms</span>
                  <span class="value">{{profile?.paymentTerms || 'N/A'}}</span>
                </div>
                <div class="summary-stat">
                  <span>Sales Representative</span>
                  <span class="value">{{profile?.salesRep || 'N/A'}}</span>
                </div>
                <div class="summary-stat">
                  <span>Customer Segment</span>
                  <span class="value">{{profile?.segment || 'N/A'}}</span>
                </div>
              </div>
              <app-skeleton-loader *ngIf="loading" [count]="4"></app-skeleton-loader>
            </div>
          </div>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .profile-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 24px;
    }
    .profile-header-info { display: flex; align-items: center; gap: 20px; }
    .profile-avatar {
      width: 80px; height: 80px; border-radius: 20px;
      background: var(--primary-light); color: var(--primary);
      display: flex; align-items: center; justify-content: center;
    }
    .profile-avatar .material-icons { font-size: 40px; }
    .info-list { display: flex; flex-direction: column; gap: 20px; }
    .info-item { display: flex; gap: 16px; }
    .info-item mat-icon { color: var(--primary); margin-top: 4px; }
    .info-item label { font-size: 12px; font-weight: 600; color: var(--text-muted); text-transform: uppercase; }
    .info-item p { margin: 2px 0 0; color: var(--text-primary); font-weight: 500; }

    .summary-stats { margin-top: 20px; display: flex; flex-direction: column; gap: 16px; }
    .summary-stat { display: flex; justify-content: space-between; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
    .summary-stat span:first-child { color: var(--text-secondary); font-size: 14px; }
    .summary-stat .value { font-weight: 600; color: var(--text-primary); }

    @media (max-width: 900px) {
      .profile-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ProfileComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  profile: any;

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getProfile().subscribe({
      next: (res) => {
        this.profile = res.data;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
