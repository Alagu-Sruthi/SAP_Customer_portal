import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private isDark$ = new BehaviorSubject<boolean>(localStorage.getItem('cp_theme') === 'dark');

  get isDark() { return this.isDark$.asObservable(); }
  get isDarkValue() { return this.isDark$.value; }

  toggle(): void {
    const next = !this.isDark$.value;
    this.isDark$.next(next);
    localStorage.setItem('cp_theme', next ? 'dark' : 'light');
    document.body.classList.toggle('dark-theme', next);
  }

  init(): void {
    document.body.classList.toggle('dark-theme', this.isDark$.value);
  }
}
