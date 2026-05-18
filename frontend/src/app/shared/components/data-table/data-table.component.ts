import { Component, Input, Output, EventEmitter, ViewChild, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SkeletonLoaderComponent } from '../skeleton-loader/skeleton-loader.component';

export interface TableColumn { key: string; label: string; type?: 'text'|'currency'|'date'|'badge'|'status'; }

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatTableModule, MatPaginatorModule, MatSortModule,
    MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule, MatTooltipModule,
    SkeletonLoaderComponent
  ],
  template: `
    <div class="table-container">
      <div class="table-toolbar">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="material-icons" style="color:var(--primary)">{{tableIcon}}</span>
          <h3 style="margin:0;color:var(--text-primary)">{{title}}</h3>
          <span class="badge badge-info" style="margin-left:4px">{{dataSource.filteredData.length}}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <mat-form-field appearance="outline" class="search-field" style="margin:0">
            <mat-label>Search</mat-label>
            <input matInput [(ngModel)]="searchTerm" (ngModelChange)="applyFilter()" placeholder="Search...">
            <mat-icon matSuffix>search</mat-icon>
          </mat-form-field>
          <button mat-stroked-button color="primary" (click)="exportCsv()" matTooltip="Export data as an Excel/CSV file">
            <mat-icon>table_view</mat-icon> Export to Excel
          </button>
        </div>
      </div>

      <app-skeleton-loader *ngIf="loading" [count]="8"></app-skeleton-loader>

      <div *ngIf="!loading">
        <table mat-table [dataSource]="dataSource" matSort style="width:100%">
          <ng-container *ngFor="let col of columns" [matColumnDef]="col.key">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>{{col.label}}</th>
            <td mat-cell *matCellDef="let row">
              <ng-container [ngSwitch]="col.type">
                <span *ngSwitchCase="'currency'">{{row[col.key] | number:'1.2-2'}}</span>
                <span *ngSwitchCase="'badge'" [class]="'badge ' + badgeClass(row[col.key])">{{row[col.key]}}</span>
                <span *ngSwitchDefault>{{row[col.key] || '—'}}</span>
              </ng-container>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions" *ngIf="rowActions && rowActions.length > 0">
            <th mat-header-cell *matHeaderCellDef style="text-align: right; width: 100px;">Actions</th>
            <td mat-cell *matCellDef="let row" style="text-align: right">
              <button mat-icon-button *ngFor="let btn of rowActions" 
                      [color]="btn.color || 'primary'" 
                      [matTooltip]="btn.label"
                      (click)="actionClick.emit({action: btn.action, row: row})">
                <mat-icon>{{btn.icon}}</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          <tr class="mat-row" *matNoDataRow>
            <td class="mat-cell" [attr.colspan]="displayedColumns.length" style="text-align:center;padding:32px;color:var(--text-muted)">
              <mat-icon>inbox</mat-icon><br>No records found
            </td>
          </tr>
        </table>
        <mat-paginator [pageSizeOptions]="[10,25,50,100]" showFirstLastButtons></mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    th.mat-header-cell { background: var(--surface-2); color: var(--text-secondary); font-weight: 600; font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.4px; }
    td.mat-cell { color: var(--text-primary); font-size: 0.875rem; border-bottom-color: var(--border) !important; }
    th.mat-header-cell { border-bottom-color: var(--border) !important; }
  `]
})
export class DataTableComponent implements OnInit, OnChanges {
  @Input() title = 'Data';
  @Input() tableIcon = 'table_chart';
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() loading = false;
  @Input() rowActions: {label: string, icon: string, action: string, color?: string}[] = [];
  @Output() actionClick = new EventEmitter<{action: string, row: any}>();
  
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  dataSource = new MatTableDataSource<any>([]);
  searchTerm = '';

  get displayedColumns() { 
    const cols = this.columns.map(c => c.key);
    if (this.rowActions && this.rowActions.length > 0) {
      cols.push('actions');
    }
    return cols;
  }

  ngOnInit() { this.dataSource.data = this.data; }
  ngOnChanges() {
    this.dataSource.data = this.data;
    setTimeout(() => {
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    });
  }

  applyFilter() { this.dataSource.filter = this.searchTerm.trim().toLowerCase(); }

  badgeClass(val: string): string {
    const v = (val || '').toLowerCase();
    if (['open','pending','not started'].includes(v))    return 'badge-warning';
    if (['complete','paid','delivered','fully processed'].includes(v)) return 'badge-success';
    if (['overdue','cancelled','error'].includes(v))     return 'badge-error';
    return 'badge-info';
  }

  exportCsv() {
    const rows = [this.columns.map(c => c.label).join(',')];
    this.dataSource.filteredData.forEach(row =>
      rows.push(this.columns.map(c => `"${row[c.key] ?? ''}"`).join(','))
    );
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${this.title.replace(/\s+/g,'-').toLowerCase()}.csv`;
    a.click();
  }
}
