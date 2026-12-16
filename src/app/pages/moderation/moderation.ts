import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { ModerationItem } from '../../models/backoffice.models';

@Component({
  selector: 'app-moderation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './moderation.html'
})
export class ModerationComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public activeTab = signal<'Pending' | 'Deleted' | 'Dismissed'>('Pending');

  public filteredItems = computed(() => {
    const tab = this.activeTab();
    return this.backoffice.moderationQueue().filter(m => m.status === tab);
  });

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
