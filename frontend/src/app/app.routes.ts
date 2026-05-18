import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'profile',
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authGuard],
  },
  {
    path: 'sales-orders',
    loadComponent: () => import('./pages/sales-order/sales-order.component').then(m => m.SalesOrderComponent),
    canActivate: [authGuard],
  },
  {
    path: 'invoices',
    loadComponent: () => import('./pages/invoice/invoice.component').then(m => m.InvoiceComponent),
    canActivate: [authGuard],
  },
  {
    path: 'deliveries',
    loadComponent: () => import('./pages/delivery/delivery.component').then(m => m.DeliveryComponent),
    canActivate: [authGuard],
  },
  {
    path: 'inquiries',
    loadComponent: () => import('./pages/inquiry/inquiry.component').then(m => m.InquiryComponent),
    canActivate: [authGuard],
  },
  {
    path: 'memos',
    loadComponent: () => import('./pages/memo/memo.component').then(m => m.MemoComponent),
    canActivate: [authGuard],
  },
  {
    path: 'forms',
    loadComponent: () => import('./pages/form/form.component').then(m => m.FormComponent),
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: 'login' },
];
