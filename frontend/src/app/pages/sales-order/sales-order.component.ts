import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-sales-order',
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
          pageTitle="Sales Orders"
          pageIcon="receipt_long">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Order History</h1>
              <p class="page-subtitle">View and track all your sales orders in one place.</p>
            </div>
          </div>

          <app-data-table
            title="All Orders"
            tableIcon="receipt_long"
            [columns]="columns"
            [data]="orders"
            [loading]="loading">
          </app-data-table>
        </main>
      </div>
    </div>
  `
})
export class SalesOrderComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  orders: any[] = [];

  columns: TableColumn[] = [
    { key: 'orderId', label: 'Order #' },
    { key: 'orderDate', label: 'Date', type: 'text' },
    { key: 'material', label: 'Material' },
    { key: 'quantity', label: 'Quantity' },
    { key: 'netValue', label: 'Net Value', type: 'currency' },
    { key: 'currency', label: 'Currency' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getSalesOrders().subscribe({
      next: (res) => {
        this.orders = res.data.orders;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
