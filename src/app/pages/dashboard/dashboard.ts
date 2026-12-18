import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { BackofficeChatMessageDto } from '../../models/backoffice.models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);
  public readonly apiOrigin = environment.apiOrigin;

  ngOnInit(): void {
    this.backoffice.refreshAll();
  }

  public async refresh(): Promise<void> {
    await this.backoffice.refreshAll();
    this.toast.success('Live PostgreSQL telemetry refreshed!');
  }

  public async resetAiFailover(): Promise<void> {
    const ok = await this.backoffice.resetAiFailover();
    if (ok) {
      this.toast.success('Activa.Ai provider failover cooldowns reset!');
    } else {
      this.toast.error('Failed to reset AI failover cooldowns.');
    }
  }

  public async moderateMessage(msg: BackofficeChatMessageDto): Promise<void> {
    if (!confirm(`Moderate message from @${msg.senderUsername}?`)) return;
    const ok = await this.backoffice.deleteChatMessage(msg.id, 'Moderated from Backoffice Dashboard');
    if (ok) {
      this.toast.success(`Removed message from @${msg.senderUsername}`);
    } else {
      this.toast.error('Failed to moderate message');
    }
  }

  public getTrendBarHeight(attempts: number): number {
    const trend = this.backoffice.analytics()?.dailyTrend || [];
    const maxVal = Math.max(1, ...trend.map(t => t.attempts));
    return attempts > 0 ? Math.max(15, Math.round((attempts / maxVal) * 100)) : 6;
  }
}
