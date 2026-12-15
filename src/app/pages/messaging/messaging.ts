import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { BackofficeChatMessageDto } from '../../models/backoffice.models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-messaging-oversight',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './messaging.html'
})
export class MessagingOversightComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public searchTerm = signal<string>('');
  public selectedGroupId = signal<string>('all');
  public readonly apiOrigin = environment.apiOrigin;

  public filteredMessages = computed(() => {
    const list = this.backoffice.chatMessages();
    const gId = this.selectedGroupId();
    const q = this.searchTerm().trim().replace(/^@/, '').toLowerCase();

    return list.filter(m => {
      const matchGroup = gId === 'all' || m.groupId === gId;
      const matchQuery =
        !q ||
        m.body.toLowerCase().includes(q) ||
        m.senderUsername.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        m.groupName.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  });

  public async moderateMessage(msg: BackofficeChatMessageDto): Promise<void> {
    if (!confirm(`Delete this group chat message from @${msg.senderUsername}?`)) return;
    const ok = await this.backoffice.deleteChatMessage(msg.id, 'Removed via Backoffice Chat Oversight');
    if (ok) {
      this.toast.success(`Moderated message from @${msg.senderUsername}`);
    } else {
      this.toast.error('Failed to delete message');
    }
  }
}
