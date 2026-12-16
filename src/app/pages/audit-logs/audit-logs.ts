import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BackofficeService } from '../../services/backoffice.service';
import { ToastService } from '../../services/toast.service';
import { AuditLogDto } from '../../models/backoffice.models';
import { DiffModalComponent } from '../../shared/modals/diff-modal.component';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, DiffModalComponent],
  templateUrl: './audit-logs.html'
})
export class AuditLogsComponent {
  public backoffice = inject(BackofficeService);
  private toast = inject(ToastService);

  public selectedEntity = signal<string>('all');
  public selectedAction = signal<string>('all');

  // Diff modal state
  public selectedLog = signal<AuditLogDto | null>(null);

  public filteredLogs = computed(() => {
    const list = this.backoffice.auditLogs();
    const entity = this.selectedEntity();
    const action = this.selectedAction();

    return list.filter(l => {
      const matchEntity = entity === 'all' || l.entityType === entity;
      const matchAction = action === 'all' || l.action === action;
      return matchEntity && matchAction;
    });
  });

  public openDiff(log: AuditLogDto): void {
    this.selectedLog.set(log);
  }

  private csvCell(value: unknown): string {
    const str = String(value ?? '');
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  }

  public exportCsv(): void {
    const logs = this.filteredLogs();
    const csv = ['ID,CreatedAt,UserEmail,Action,EntityType,EntityId,IPAddress'];
    logs.forEach(l => {
      csv.push([
        this.csvCell(l.id),
        this.csvCell(l.createdAt),
        this.csvCell(l.userEmail || ''),
        this.csvCell(l.action),
        this.csvCell(l.entityType),
        this.csvCell(l.entityId),
        this.csvCell(l.ipAddress || '')
      ].join(','));
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activa-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.toast.info('Exported audit trail to CSV');
  }
}
