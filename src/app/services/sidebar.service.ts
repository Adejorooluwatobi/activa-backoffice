import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  private readonly COLLAPSED_KEY = 'activa_admin_sidebar_collapsed';
  public isCollapsed = signal<boolean>(localStorage.getItem(this.COLLAPSED_KEY) === 'true');
  public isMobileDrawerOpen = signal<boolean>(false);

  public toggle(): void {
    if (window.innerWidth < 768) {
      this.isMobileDrawerOpen.update(v => !v);
    } else {
      this.isCollapsed.update(v => {
        const next = !v;
        localStorage.setItem(this.COLLAPSED_KEY, String(next));
        return next;
      });
    }
  }

  public closeMobile(): void {
    this.isMobileDrawerOpen.set(false);
  }
}
