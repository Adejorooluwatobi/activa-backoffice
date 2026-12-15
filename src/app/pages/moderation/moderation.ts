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

  public dismiss(item: ModerationItem): void {
    this.backoffice.moderateItem(item.id, 'Dismissed', 'Content deemed within acceptable guidelines');
    this.toast.info('Flag dismissed. Item marked as safe.');
  }

  public deleteItem(item: ModerationItem): void {
    const reason = prompt(`Reason for removing this ${item.targetType}:`, 'Violation of community safety and discussion policies');
    if (reason) {
      this.backoffice.moderateItem(item.id, 'Deleted', reason);
      this.toast.error(`Censored & deleted ${item.targetType} from platform discussions.`);
    }
  }
}
