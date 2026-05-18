import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-inquiry',
  standalone: true,
  imports: [
    CommonModule,
    SidebarComponent,
    NavbarComponent,
    DataTableComponent
  ],
  template: `
    <div class="portal-layout">
      <app-sidebar [collapsed]="sidebarCollapsed"></app-sidebar>
      <div class="portal-content" [class.sidebar-collapsed]="sidebarCollapsed">
        <app-navbar
          [(collapsed)]="sidebarCollapsed"
          pageTitle="Inquiries"
          pageIcon="help_outline">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Inquiries</h1>
              <p class="page-subtitle">Track your requests and inquiries status.</p>
            </div>
          </div>

          <app-data-table
            title="All Inquiries"
            tableIcon="help_outline"
            [columns]="columns"
            [data]="inquiries"
            [loading]="loading">
          </app-data-table>
        </main>
      </div>
    </div>
  `
})
export class InquiryComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  inquiries: any[] = [];

  columns: TableColumn[] = [
    { key: 'inquiryNo', label: 'Inquiry #' },
    { key: 'inquiryDate', label: 'Date' },
    { key: 'material', label: 'Material' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'netValue', label: 'Net Value', type: 'currency' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getInquiries().subscribe({
      next: (res) => {
        this.inquiries = res.data.inquiries;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
