import { Component, computed, ElementRef, HostListener, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { BackofficeService } from '../../services/backoffice.service';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { SidebarService } from '../../services/sidebar.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './header.html',
  host: {
    class: 'shrink-0 w-full z-30'
  }
})
export class HeaderComponent {
  public backoffice = inject(BackofficeService);
  public theme = inject(ThemeService);
  public auth = inject(AuthService);
  public sidebar = inject(SidebarService);
  private router = inject(Router);
  private toast = inject(ToastService);

  @ViewChild('globalSearchInput') globalSearchInput?: ElementRef<HTMLInputElement>;

  public isDropdownOpen = signal<boolean>(false);
  public searchQuery = signal<string>('');
  public isSearchOpen = signal<boolean>(false);

  public searchMatches = computed(() => {
    const q = this.searchQuery().trim().toLowerCase().replace(/^@/, '');
    if (q.length < 2) return { users: [], groups: [] };
    const users = this.backoffice
      .users()
      .filter(
        u =>
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.username || '').toLowerCase().includes(q)
      )
      .slice(0, 4);
    const groups = this.backoffice
      .groups()
      .filter(g => g.name.toLowerCase().includes(q) || g.category.toLowerCase().includes(q))
      .slice(0, 4);
    return { users, groups };
  });

  @HostListener('document:keydown', ['$event'])
  public onGlobalKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.globalSearchInput?.nativeElement?.focus();
      this.isSearchOpen.set(true);
    } else if (event.key === 'Escape') {
      this.isSearchOpen.set(false);
      this.isDropdownOpen.set(false);
    }
  }

  public navigateSearch(route: string): void {
    this.isSearchOpen.set(false);
    this.searchQuery.set('');
    void this.router.navigate([route]);
  }

  public toggleProfileMenu(e: Event): void {
    e.stopPropagation();
    this.isDropdownOpen.update(v => !v);
  }

  public resetState(): void {
    this.backoffice.refreshAll();
    this.toast.success('Refreshed live platform data from PostgreSQL.');
    this.isDropdownOpen.set(false);
  }

  public logout(): void {
    this.isDropdownOpen.set(false);
    this.auth.logout();
    this.toast.info('Session ended. Signed out of admin console.');
  }
}
