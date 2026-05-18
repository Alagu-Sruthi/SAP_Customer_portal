import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-memo',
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
          pageTitle="Memos"
          pageIcon="sticky_note_2">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Memos</h1>
              <p class="page-subtitle">View your credit/debit notes and internal memos.</p>
            </div>
          </div>

          <app-data-table
            title="Recent Memos"
            tableIcon="sticky_note_2"
            [columns]="columns"
            [data]="memos"
            [loading]="loading">
          </app-data-table>
        </main>
      </div>
    </div>
  `
})
export class MemoComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  memos: any[] = [];

  columns: TableColumn[] = [
    { key: 'memoNo', label: 'Memo #' },
    { key: 'date', label: 'Date' },
    { key: 'type', label: 'Type' },
    { key: 'subject', label: 'Subject' },
    { key: 'amount', label: 'Amount', type: 'currency' },
    { key: 'currency', label: 'Currency' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getMemos().subscribe({
      next: (res) => {
        this.memos = res.data.memos;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }
}
