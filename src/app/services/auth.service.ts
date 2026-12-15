import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'SuperAdmin' | 'Moderator' | 'Auditor';
  avatar: string;
  title: string;
}

interface AuthResponse {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  accessToken: string;
  refreshToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly TOKEN_KEY = 'activa_admin_jwt';
  private readonly USER_KEY = 'activa_admin_user';
  private readonly API_BASE = environment.apiUrl;

  private http = inject(HttpClient);
  private router = inject(Router);

  public currentAdmin = signal<AdminUser | null>(this.getStoredUser());
  public token = signal<string | null>(localStorage.getItem(this.TOKEN_KEY));

  private getStoredUser(): AdminUser | null {
    try {
      const stored = localStorage.getItem(this.USER_KEY);
      if (stored) return JSON.parse(stored) as AdminUser;
    } catch {
      // ignore storage errors
    }
    return null;
  }

  public isAuthenticated(): boolean {
    return !!this.currentAdmin() && !!this.token();
  }

  public setToken(newToken: string | null): void {
    this.token.set(newToken);
    try {
      if (newToken) localStorage.setItem(this.TOKEN_KEY, newToken);
      else localStorage.removeItem(this.TOKEN_KEY);
    } catch {
      // ignore
    }
  }

  public async login(email: string, password: string): Promise<string | null> {
    const cleanEmail = email.trim().toLowerCase();

    try {
      const res = await firstValueFrom(
        this.http.post<AuthResponse>(`${this.API_BASE}/auth/login`, {
          email: cleanEmail,
          password
        })
      );

      if (res.role !== 'SuperAdmin') {
        return 'Access denied. Only SuperAdmin accounts can enter Activa Backoffice.';
      }

      const adminUser: AdminUser = {
        id: res.userId,
        name: res.fullName,
        email: res.email,
        role: 'SuperAdmin',
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
        title: 'Platform SuperAdmin'
      };

      this.setToken(res.accessToken);
      this.currentAdmin.set(adminUser);
      localStorage.setItem(this.USER_KEY, JSON.stringify(adminUser));
      return null;
    } catch (err: unknown) {
      const e = err as { error?: { detail?: string } };
      return e?.error?.detail || 'Invalid SuperAdmin email or password.';
    }
  }

  public async loginAsDemoSuperAdmin(): Promise<string | null> {
    return this.login('admin@activa.org', 'Admin123!');
  }

  public logout(): void {
    this.setToken(null);
    this.currentAdmin.set(null);
    localStorage.removeItem(this.USER_KEY);
    this.router.navigate(['/login']);
  }
}
