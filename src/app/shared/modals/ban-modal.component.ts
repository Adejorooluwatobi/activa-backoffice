import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ban-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" (click)="cancel.emit()"></div>
      <div class="theme-surface border rounded-3xl p-6 shadow-2xl max-w-md w-full relative z-10 animate-fade-in space-y-4">
        
        <div class="flex items-center space-x-3 text-rose-500">
          <div class="w-10 h-10 rounded-2xl bg-rose-500/10 flex items-center justify-center">
            <i class="fa-solid fa-user-slash text-base"></i>
          </div>
          <div>
            <h3 class="text-base font-extrabold theme-text-primary">Suspend User Account</h3>
            <p class="text-xs theme-text-muted">Target: {{ userName }}</p>
          </div>
        </div>

        <p class="text-xs theme-text-muted leading-relaxed">
          Suspending this user will revoke their authentication tokens and immediately prevent them from posting lectures, asking questions, or voting.
        </p>

        <div class="space-y-1.5">
          <label class="text-[11px] font-bold theme-text-primary">Official Suspension Reason</label>
          <textarea [(ngModel)]="reason" rows="3" placeholder="e.g. Automated spam distribution or persistent violations..."
                    class="w-full p-3 theme-input rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-rose-500"></textarea>
        </div>

        <div class="flex items-center justify-end space-x-3 pt-2">
          <button (click)="cancel.emit()" class="px-4 py-2 theme-surface border rounded-xl text-xs font-semibold theme-text-muted hover:theme-text-primary">
            Cancel
          </button>
          <button (click)="onConfirm()" class="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md transition">
            Suspend Account
          </button>
        </div>

      </div>
    </div>
  `
})
export class BanModalComponent {
  @Input({ required: true }) userName = '';
  @Output() confirm = new EventEmitter<string>();
  @Output() cancel = new EventEmitter<void>();

  public reason = '';

  public onConfirm(): void {
    const trimmed = this.reason.trim();
    if (!trimmed) {
      alert('Please specify a suspension reason for audit compliance.');
      return;
    }
    this.confirm.emit(trimmed);
  }
}
