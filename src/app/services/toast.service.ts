import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  public toasts = signal<Toast[]>([]);

  public show(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', duration = 3500): void {
    const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const newToast: Toast = { id, message, type };

    this.toasts.update(list => [...list, newToast]);

    setTimeout(() => {
      this.remove(id);
    }, duration);
  }

  public success(message: string): void {
    this.show(message, 'success');
  }

  public error(message: string): void {
    this.show(message, 'error');
  }

  public warning(message: string): void {
    this.show(message, 'warning');
  }

  public info(message: string): void {
    this.show(message, 'info');
  }

  public remove(id: string): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
