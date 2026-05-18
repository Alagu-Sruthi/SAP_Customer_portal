import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../../shared/layout/sidebar/sidebar.component';
import { NavbarComponent } from '../../shared/layout/navbar/navbar.component';
import { DataTableComponent, TableColumn } from '../../shared/components/data-table/data-table.component';
import { ApiService } from '../../core/services/api.service';

@Component({
  selector: 'app-form',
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
          pageTitle="Forms & Documents"
          pageIcon="folder_open">
        </app-navbar>

        <main class="page-body">
          <div class="page-header">
            <div>
              <h1 class="page-title">Forms</h1>
              <p class="page-subtitle">Access your documents, certificates, and forms.</p>
            </div>
          </div>

          <app-data-table
            title="Available Documents"
            tableIcon="folder_open"
            [columns]="columns"
            [data]="forms"
            [loading]="loading"
            [rowActions]="[{label: 'Download PDF', icon: 'picture_as_pdf', action: 'download', color: 'warn'}]"
            (actionClick)="handleAction($event)">
          </app-data-table>
        </main>
      </div>
    </div>
  `
})
export class FormComponent implements OnInit {
  sidebarCollapsed = false;
  loading = true;
  forms: any[] = [];

  columns: TableColumn[] = [
    { key: 'formNo', label: 'Document #' },
    { key: 'date', label: 'Date' },
    { key: 'formType', label: 'Type' },
    { key: 'description', label: 'Description' },
    { key: 'status', label: 'Status', type: 'badge' }
  ];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getForms().subscribe({
      next: (res) => {
        this.forms = res.data.forms;
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  handleAction(event: {action: string, row: any}) {
    if (event.action === 'download' && event.row.formNo) {
      this.downloadPdf(event.row.formNo);
    }
  }

  downloadPdf(vbeln: string) {
    this.api.getFormPdf(vbeln).subscribe({
      next: (res) => {
        if (res.data.pdf) {
          try {
            // Remove any whitespace, XML entities, or non-base64 characters from SAP's base64 string
            const cleanBase64 = res.data.pdf.replace(/&#x[0-9A-Fa-f]+;/g, '').replace(/[^A-Za-z0-9+/=]/g, '');
            const byteCharacters = atob(cleanBase64);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], {type: 'application/pdf'});
            
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `Document_${vbeln}.pdf`;
            a.click();
          } catch (e) {
            console.error('Error decoding PDF:', e);
            alert('Failed to decode the PDF document.');
          }
        } else {
          alert('PDF not available for this document.');
        }
      },
      error: () => alert('Failed to download PDF from server.')
    });
  }
}
