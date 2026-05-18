import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-delivery',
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
          pageTitle="Deliveries"
          pageIcon="local_shipping">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Deliveries</h1>
              <p class="page-subtitle">Monitor your shipment and delivery statuses.</p>
            </div>
          </div>

          <app-data-table
            title="Recent Deliveries"
            tableIcon="local_shipping"
            [columns]="columns"
            [data]="deliveries"
            [loading]="loading">
          </app-data-table>
        </main>
      </div>
    </div>
  `
})
export class DeliveryComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  deliveries: any[] = [];

  columns: TableColumn[] = [
    { key: 'deliveryNo', label: 'Delivery #' },
    { key: 'deliveryDate', label: 'Ship Date' },
    { key: 'salesOrder', label: 'Order #' },
    { key: 'material', label: 'Material' },
    { key: 'quantity', label: 'Qty' },
    { key: 'trackingNo', label: 'Tracking' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getDeliveries().subscribe({
      next: (res) => {
        this.deliveries = res.data.deliveries;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
