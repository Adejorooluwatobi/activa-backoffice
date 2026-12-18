import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { BackofficeActivityItemDto, ModerationItem } from '../../models/backoffice.models';

@Component({
  selector: 'app-moderation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './moderation.html'
})
export class ModerationComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public activeTab = signal<'Pending' | 'Deleted' | 'Dismissed'>('Pending');
  public activitySearch = signal<string>('');
  public activityStatusFilter = signal<string>('All');

  public filteredItems = computed(() => {
    const tab = this.activeTab();
    return this.backoffice.moderationQueue().filter(m => m.status === tab);
  });

  public filteredActivities = computed(() => {
    const search = this.activitySearch().trim().toLowerCase();
    const status = this.activityStatusFilter();
    return this.backoffice.activities().filter(a => {
      if (status !== 'All' && a.status !== status) return false;
      if (!search) return true;
      return (
        a.title.toLowerCase().includes(search) ||
        a.groupName.toLowerCase().includes(search) ||
        a.type.toLowerCase().includes(search)
      );
    });
  });

  public async closeActivity(act: BackofficeActivityItemDto): Promise<void> {
    const reason = prompt(`Close "${act.title}" (${act.groupName})? Reason:`, 'Closed by platform governance');
    if (!reason) return;
    const ok = await this.backoffice.closeActivity(act.id, reason);
    if (ok) this.toast.success(`Closed activity "${act.title}"`);
    else this.toast.error('Failed to close activity.');
  }

  public async deleteActivity(act: BackofficeActivityItemDto): Promise<void> {
    if (!confirm(`Permanently delete activity "${act.title}" from ${act.groupName}?`)) return;
    const ok = await this.backoffice.deleteActivityOversight(act.id);
    if (ok) this.toast.success(`Deleted activity "${act.title}"`);
    else this.toast.error('Failed to delete activity.');
  }

  public setTab(tab: 'Pending' | 'Deleted' | 'Dismissed'): void {
    this.activeTab.set(tab);
  }

  public async dismiss(item: ModerationItem): Promise<void> {
    const ok = await this.backoffice.moderateItem(item.id, 'Dismissed', 'Content deemed within acceptable guidelines');
    if (ok) {
      this.toast.success('Flag dismissed. Item marked as safe.');
    } else {
      this.toast.error('Failed to dismiss report.');
    }
  }

  public async deleteItem(item: ModerationItem): Promise<void> {
    const reason = prompt(`Reason for removing this ${item.targetType}:`, 'Violation of community safety and discussion policies');
    if (reason) {
      const ok = await this.backoffice.moderateItem(item.id, 'Deleted', reason);
      if (ok) {
        this.toast.success(`Removed ${item.targetType} from platform discussions.`);
      } else {
        this.toast.error(`Failed to remove ${item.targetType}.`);
      }
    }
  }
}
