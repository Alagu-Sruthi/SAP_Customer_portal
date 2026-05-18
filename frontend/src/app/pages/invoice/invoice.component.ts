import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-invoice',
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
          pageTitle="Invoices"
          pageIcon="description">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Invoices</h1>
              <p class="page-subtitle">Track your billing and payment history.</p>
            </div>
          </div>

          <app-data-table
            title="Invoice History"
            tableIcon="description"
            [columns]="columns"
            [data]="invoices"
            [loading]="loading">
          </app-data-table>
        </main>
      </div>
    </div>
  `
})
export class InvoiceComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  invoices: any[] = [];

  columns: TableColumn[] = [
    { key: 'invoiceNo', label: 'Invoice #' },
    { key: 'invoiceDate', label: 'Date' },
    { key: 'dueDate', label: 'Due Date' },
    { key: 'grossAmount', label: 'Total Amount', type: 'currency' },
    { key: 'currency', label: 'Currency' },
    { key: 'salesOrder', label: 'Sales Order' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getInvoices().subscribe({
      next: (res) => {
        this.invoices = res.data.invoices;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
