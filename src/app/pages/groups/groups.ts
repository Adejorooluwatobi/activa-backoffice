import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { GroupDto } from '../../models/backoffice.models';

@Component({
  selector: 'app-groups',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './groups.html'
})
export class GroupsComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public searchTerm = signal<string>('');
  public selectedCategory = signal<string>('all');
  public selectedStatus = signal<string>('all');

  public filteredGroups = computed(() => {
    const list = this.backoffice.groups();
    const search = this.searchTerm().toLowerCase().trim();
    const cat = this.selectedCategory();
    const status = this.selectedStatus();

    return list.filter(g => {
      const matchSearch = !search || 
        g.name.toLowerCase().includes(search) || 
        g.description.toLowerCase().includes(search) ||
        g.creatorName.toLowerCase().includes(search);
      const matchCategory = cat === 'all' || g.category === cat;
      const matchStatus = status === 'all' || g.status === status;
      return matchSearch && matchCategory && matchStatus;
    });
  });

  public toggleVerified(group: GroupDto): void {
    this.backoffice.toggleGroupVerified(group.id);
    this.toast.info(`Updated verification for "${group.name}"`);
  }

  public async toggleSuspended(group: GroupDto): Promise<void> {
    const action = group.status === 'Active' ? 'Archive / Freeze' : 'Unarchive / Resume';
    if (confirm(`${action} community "${group.name}"?`)) {
      const ok = await this.backoffice.toggleGroupSuspended(group.id);
      if (ok) {
        this.toast.success(`${action} applied to "${group.name}"`);
      } else {
        this.toast.error(`Failed to update status for "${group.name}"`);
      }
    }
  }
}
