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

  public handleConfirmBan(reason: string): void {
    const user = this.banModalUser();
    if (!user) return;

    this.backoffice.banUser(user.id, reason);
    this.toast.error(`Suspended account for ${user.fullName}`);
    this.banModalUser.set(null);
  }

  public handleUnban(user: BackofficeUserDto): void {
    if (confirm(`Restore account access for ${user.fullName}?`)) {
      this.backoffice.unbanUser(user.id);
      this.toast.success(`Restored account access for ${user.fullName}`);
    }
  }

  public changeRole(user: BackofficeUserDto): void {
    const nextRole = prompt(`Update role for ${user.fullName} (SuperAdmin, Group Admin, Member):`, user.role);
    if (nextRole && ['SuperAdmin', 'Group Admin', 'Member'].includes(nextRole)) {
      this.backoffice.updateUserRole(user.id, nextRole as UserRole);
      this.toast.success(`Updated role for ${user.fullName} to ${nextRole}`);
    }
  }

  public exportCsv(): void {
    const users = this.filteredUsers();
    const csv = ['ID,FullName,Email,Role,Reputation,Status,CreatedAt'];
    users.forEach(u => {
      csv.push(`"${u.id}","${u.fullName}","${u.email}","${u.role}",${u.reputationScore},"${u.isActive ? 'Active' : 'Suspended'}","${u.createdAt}"`);
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activa-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    this.toast.info('Exported users to CSV');
  }
}
