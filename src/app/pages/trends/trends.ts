import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { HashtagTrendDto } from '../../models/backoffice.models';

@Component({
  selector: 'app-trends-governance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './trends.html'
})
export class TrendsGovernanceComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public searchTerm = signal<string>('');

  public filteredTrends = computed(() => {
    const q = this.searchTerm().trim().replace(/^#/, '').toLowerCase();
    return this.backoffice.trends().filter(
      t => !q || t.tag.includes(q) || t.displayTag.toLowerCase().includes(q)
    );
  });

  public async removeTrend(trend: HashtagTrendDto): Promise<void> {
    if (!confirm(`Remove trending hashtag #${trend.displayTag}?`)) return;
    const ok = await this.backoffice.deleteTrend(trend.tag);
    if (ok) {
      this.toast.success(`Removed #${trend.displayTag} and logged audit trail`);
    } else {
      this.toast.error('Failed to remove trend');
    }
  }
}
