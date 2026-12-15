import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly THEME_KEY = 'activa_theme';
  public isDark = signal<boolean>(false);

  constructor() {
    const saved = localStorage.getItem(this.THEME_KEY);
    const initialDark = saved === 'dark';
    this.isDark.set(initialDark);

    // Synchronize HTML root class with Signal
    effect(() => {
      const dark = this.isDark();
      if (dark) {
        document.documentElement.classList.add('dark');
        localStorage.setItem(this.THEME_KEY, 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem(this.THEME_KEY, 'light');
      }
    });
  }

  public toggle(): void {
    this.isDark.update(v => !v);
  }

  public toggleTheme(): void {
    this.toggle();
  }
}
