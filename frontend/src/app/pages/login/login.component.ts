import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule
  ],
  template: `
    <div class="login-container">
      <div class="login-overlay"></div>
      <mat-card class="login-card">
        <div class="login-header">
          <div class="logo-circle">
            <mat-icon>hub</mat-icon>
          </div>
          <h1>Welcome Back</h1>
          <p>Sign in to access your customer portal</p>
        </div>

        <mat-progress-bar mode="indeterminate" *ngIf="loading" class="login-progress"></mat-progress-bar>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <mat-form-field appearance="outline">
            <mat-label>Customer ID</mat-label>
            <input matInput formControlName="customerId" placeholder="e.g. 10001">
            <mat-icon matPrefix>badge</mat-icon>
            <mat-error *ngIf="loginForm.get('customerId')?.hasError('required')">Customer ID is required</mat-error>
          </mat-form-field>



          <mat-form-field appearance="outline">
            <mat-label>Password</mat-label>
            <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
            <mat-icon matPrefix>lock</mat-icon>
            <button mat-icon-button matSuffix (click)="hidePassword = !hidePassword" type="button">
              <mat-icon>{{hidePassword ? 'visibility_off' : 'visibility'}}</mat-icon>
            </button>
            <mat-error *ngIf="loginForm.get('password')?.hasError('required')">Password is required</mat-error>
          </mat-form-field>

          <button mat-flat-button color="primary" type="submit" [disabled]="loginForm.invalid || loading" class="submit-btn">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="login-footer">
          <p>&copy; 2024 Customer Portal. All rights reserved.</p>
        </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #1e2247 0%, #3949ab 100%);
      position: relative;
      overflow: hidden;
    }
    .login-overlay {
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      background: url('https://www.transparenttextures.com/patterns/cubes.png');
      opacity: 0.1;
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      padding: 40px;
      border-radius: 24px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      position: relative;
      z-index: 1;
      background: var(--surface);
    }
    .login-header {
      text-align: center;
      margin-bottom: 32px;
    }
    .logo-circle {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #5c6bc0, #26c6da);
      border-radius: 50%;
      display: flex;
      justify-content: center;
      align-items: center;
      margin: 0 auto 16px;
      color: white;
      box-shadow: 0 8px 16px rgba(92,107,192,0.3);
    }
    .logo-circle mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .login-header h1 { margin: 0; font-size: 24px; font-weight: 700; color: var(--text-primary); }
    .login-header p { margin: 8px 0 0; color: var(--text-secondary); font-size: 14px; }
    .login-form { display: flex; flex-direction: column; gap: 16px; margin-top: 16px; }
    .submit-btn {
      height: 48px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 12px;
      margin-top: 16px;
    }
    .login-progress {
      position: absolute;
      top: 0; left: 0; right: 0;
      border-top-left-radius: 24px;
      border-top-right-radius: 24px;
    }
    .login-footer {
      text-align: center;
      margin-top: 32px;
      color: var(--text-muted);
      font-size: 12px;
    }
    mat-form-field { width: 100%; }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {
    this.loginForm = this.fb.group({
      customerId: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    this.loading = true;
    const { password, customerId } = this.loginForm.value;

    this.auth.login(customerId, password).subscribe({
      next: (res) => {
        this.loading = false;
        this.toast.success('Login successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.toast.error(err.error?.message || 'Login failed. Please check your credentials.');
      }
    });
  }
}
