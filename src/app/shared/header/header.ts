import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BackofficeService } from '../../services/backoffice.service';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { SidebarService } from '../../services/sidebar.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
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
  private toast = inject(ToastService);

  public isDropdownOpen = signal<boolean>(false);

  public toggleProfileMenu(e: Event): void {
    e.stopPropagation();
    this.isDropdownOpen.update(v => !v);
  }

  public resetState(): void {
    if (confirm('Reset all backoffice state back to default demo data?')) {
      this.backoffice.resetToDefaults();
      this.toast.success('Reset demo state to initial defaults.');
      this.isDropdownOpen.set(false);
    }
  }

  public logout(): void {
    this.isDropdownOpen.set(false);
    this.auth.logout();
    this.toast.info('Session ended. Signed out of admin console.');
  }
}
