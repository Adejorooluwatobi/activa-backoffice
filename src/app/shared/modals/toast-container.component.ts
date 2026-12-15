import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-3 text-xs font-semibold pointer-events-auto transform transition-all duration-300 animate-fade-in"
             [ngClass]="{
               'bg-emerald-600 text-white': toast.type === 'success',
               'bg-rose-600 text-white': toast.type === 'error',
               'bg-amber-600 text-white': toast.type === 'warning',
               'bg-slate-800 text-white': toast.type === 'info'
             }">
          <i class="fa-solid text-sm" [ngClass]="{
            'fa-circle-check': toast.type === 'success',
            'fa-circle-exclamation': toast.type === 'error',
            'fa-triangle-exclamation': toast.type === 'warning',
            'fa-circle-info': toast.type === 'info'
          }"></i>
          <span>{{ toast.message }}</span>
          <button (click)="toastService.remove(toast.id)" class="ml-2 hover:opacity-80">
            <i class="fa-solid fa-xmark text-xs"></i>
          </button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  public toastService = inject(ToastService);
}
