import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-diff-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" (click)="close.emit()"></div>
      <div class="theme-surface border rounded-3xl p-6 shadow-2xl max-w-4xl w-full relative z-10 animate-fade-in space-y-4 max-h-[90vh] flex flex-col">
        
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div class="flex items-center space-x-2.5">
            <i class="fa-solid fa-code-compare text-activa-500 text-sm"></i>
            <h3 class="text-sm font-extrabold theme-text-primary">{{ title }}</h3>
          </div>
          <button (click)="close.emit()" class="p-1.5 theme-text-muted hover:theme-text-primary">
            <i class="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 overflow-y-auto">
          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-rose-500 flex items-center space-x-1.5">
              <i class="fa-solid fa-minus text-[10px]"></i>
              <span>Previous State (OldValueJson)</span>
            </div>
            <pre class="code-viewer h-64 overflow-auto"><code [innerHTML]="format(beforeJson)"></code></pre>
          </div>
          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-emerald-500 flex items-center space-x-1.5">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>Resulting State (NewValueJson)</span>
            </div>
            <pre class="code-viewer h-64 overflow-auto"><code [innerHTML]="format(afterJson)"></code></pre>
          </div>
        </div>

        <div class="flex justify-end pt-2">
          <button (click)="close.emit()" class="px-4 py-2 theme-surface border rounded-xl text-xs font-semibold theme-text-primary">
            Close Viewer
          </button>
        </div>

      </div>
    </div>
  `
})
export class DiffModalComponent {
  @Input() title = 'State Diff Inspection';
  @Input() beforeJson: string | null = null;
  @Input() afterJson: string | null = null;
  @Output() close = new EventEmitter<void>();

  private escapeHtml(raw: string): string {
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  public format(data: string | null): string {
    if (!data) return '<span class="text-slate-500 italic">None (Created or Empty)</span>';
    try {
      const obj = typeof data === 'string' ? JSON.parse(data) : data;
      const escaped = this.escapeHtml(JSON.stringify(obj, null, 2));
      return escaped
        .replace(/"([^"\\]*(?:\\.[^"\\]*)*)":/g, '<span class="text-activa-400">"$1"</span>:')
        .replace(/: "([^"\\]*(?:\\.[^"\\]*)*)"/g, ': <span class="text-emerald-300">"$1"</span>')
        .replace(/: (-?\d+(?:\.\d+)?)/g, ': <span class="text-amber-300">$1</span>')
        .replace(/: (true|false|null)/g, ': <span class="text-pink-400">$1</span>');
    } catch {
      return this.escapeHtml(String(data));
    }
  }
}
