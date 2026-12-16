import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { BackofficeUserDto, UserRole } from '../../models/backoffice.models';
import { BanModalComponent } from '../../shared/modals/ban-modal.component';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, BanModalComponent],
  templateUrl: './users.html'
})
export class UsersComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public searchTerm = signal<string>('');
  public selectedRole = signal<string>('all');
  public selectedStatus = signal<string>('all');

  // Modal state
  public banModalUser = signal<BackofficeUserDto | null>(null);

  public filteredUsers = computed(() => {
    const list = this.backoffice.users();
    const search = this.searchTerm().toLowerCase().trim();
    const role = this.selectedRole();
    const status = this.selectedStatus();

    return list.filter(u => {
      const cleanSearch = search.replace(/^@/, '');
      const matchSearch = !cleanSearch || 
        (u.username || '').toLowerCase().includes(cleanSearch) ||
        u.fullName.toLowerCase().includes(cleanSearch) || 
        u.email.toLowerCase().includes(cleanSearch);
      const matchRole = role === 'all' || u.role === role;
      const matchStatus = status === 'all' || 
        (status === 'active' && u.isActive) || 
        (status === 'banned' && !u.isActive);
      return matchSearch && matchRole && matchStatus;
    });
  });

  public openBanModal(user: BackofficeUserDto): void {
    this.banModalUser.set(user);
  }

  public async handleConfirmBan(reason: string): Promise<void> {
    const user = this.banModalUser();
    if (!user) return;

    const ok = await this.backoffice.banUser(user.id, reason);
    if (ok) {
      this.toast.success(`Suspended account for ${user.fullName}`);
      this.banModalUser.set(null);
    } else {
      this.toast.error(`Failed to suspend account for ${user.fullName}`);
    }
  }

  public async handleUnban(user: BackofficeUserDto): Promise<void> {
    if (confirm(`Restore account access for ${user.fullName}?`)) {
      const ok = await this.backoffice.unbanUser(user.id);
      if (ok) {
        this.toast.success(`Restored account access for ${user.fullName}`);
      } else {
        this.toast.error(`Failed to restore account access for ${user.fullName}`);
      }
    }
  }

  public async changeRole(user: BackofficeUserDto): Promise<void> {
    const nextRole = prompt(
      `Update global platform role for ${user.fullName} (SuperAdmin or Member):`,
      user.role === 'SuperAdmin' ? 'SuperAdmin' : 'Member'
    );
    if (nextRole && ['SuperAdmin', 'Member'].includes(nextRole)) {
      const ok = await this.backoffice.updateUserRole(user.id, nextRole as UserRole);
      if (ok) {
        this.toast.success(`Updated global role for ${user.fullName} to ${nextRole}`);
      } else {
        this.toast.error(`Failed to update role for ${user.fullName}`);
      }
    }
  }

  private csvCell(value: unknown): string {
    const str = String(value ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  public exportCsv(): void {
    const users = this.filteredUsers();
    const csv = ['ID,FullName,Email,Role,Reputation,Status,CreatedAt'];
    users.forEach(u => {
      csv.push([
        this.csvCell(u.id),
        this.csvCell(u.fullName),
        this.csvCell(u.email),
        this.csvCell(u.role),
        String(u.reputationScore),
        this.csvCell(u.isActive ? 'Active' : 'Suspended'),
        this.csvCell(u.createdAt)
      ].join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activa-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toast.info('Exported users to CSV');
  }
}
