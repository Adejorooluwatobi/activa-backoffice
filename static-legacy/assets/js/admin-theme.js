/**
 * Activa System Admin Backoffice — Theme Controller
 * Synchronized with Activa platform theme state (defaults to light mode)
 */

class AdminThemeManager {
  constructor() {
    this.THEME_KEY = 'activa_theme';
    this.init();
  }

  init() {
    const saved = localStorage.getItem(this.THEME_KEY);
    // Light is default unless user explicitly chose dark
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    this.updateToggleIcon();
  }

  isDark() {
    return document.documentElement.classList.contains('dark');
  }

  toggle() {
    if (this.isDark()) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem(this.THEME_KEY, 'light');
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem(this.THEME_KEY, 'dark');
    }
    this.updateToggleIcon();
  }

  updateToggleIcon() {
    const icon = document.getElementById('adminThemeIcon');
    if (icon) {
      if (this.isDark()) {
        icon.className = 'fa-solid fa-sun text-amber-400 text-xs sm:text-sm';
      } else {
        icon.className = 'fa-solid fa-moon text-slate-500 text-xs sm:text-sm';
      }
    }
  }
}

window.adminTheme = new AdminThemeManager();
