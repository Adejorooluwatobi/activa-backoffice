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

  public exportCsv(): void {
    const logs = this.filteredLogs();
    const csv = ['ID,CreatedAt,UserEmail,Action,EntityType,EntityId,IPAddress'];
    logs.forEach(l => {
      csv.push(`"${l.id}","${l.createdAt}","${l.userEmail || ''}","${l.action}","${l.entityType}","${l.entityId}","${l.ipAddress || ''}"`);
    });
    const blob = new Blob([csv.join('\n')], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `activa-audit-trail-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    this.toast.info('Exported audit trail to CSV');
  }
}
