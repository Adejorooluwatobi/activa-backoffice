import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BackofficeService } from '../../services/backoffice.service';
import { ThemeService } from '../../services/theme.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {
  public authService = inject(AuthService);
  private backoffice = inject(BackofficeService);
  public themeService = inject(ThemeService);
  private router = inject(Router);
  private toast = inject(ToastService);

  public email = signal<string>('admin@activa.org');
  public password = signal<string>('Admin123!');
  public showPassword = signal<boolean>(false);
  public rememberMe = signal<boolean>(true);
  public loginError = signal<string | null>(null);
  public isLoading = signal<boolean>(false);

  public quickFill(role: 'superadmin' | 'moderator' | 'root'): void {
    if (role === 'superadmin') {
      this.email.set('marcus.adeyemi@activa.org');
      this.password.set('admin123');
    } else if (role === 'moderator') {
      this.email.set('mod@activa.org');
      this.password.set('mod123');
    } else if (role === 'root') {
      this.email.set('admin@activa.org');
      this.password.set('admin123');
    }
    this.loginError.set(null);
  }

  public async doLogin(): Promise<void> {
    const currentEmail = this.email().trim();
    const currentPassword = this.password().trim();

    if (!currentEmail || !currentPassword) {
      this.loginError.set('Please provide your administrative email and password.');
      return;
    }

    this.isLoading.set(true);
    this.loginError.set(null);

    try {
      const error = await this.authService.login(currentEmail, currentPassword);
      if (error) {
        this.loginError.set(error);
      } else {
        await this.backoffice.refreshAll();
        const admin = this.authService.currentAdmin();
        this.toast.success(`Welcome back, ${admin?.name || 'Administrator'}!`);
        await this.router.navigate(['/dashboard']);
      }
    } catch {
      this.loginError.set('An unexpected system error occurred during authentication.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
