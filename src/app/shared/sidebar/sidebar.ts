import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarService } from '../../services/sidebar.service';
import { BackofficeService } from '../../services/backoffice.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.html',
  host: {
    class: 'h-full flex flex-col shrink-0'
  }
})
export class SidebarComponent {
  public sidebar = inject(SidebarService);
  public backoffice = inject(BackofficeService);

  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
      event.preventDefault();
      this.sidebar.toggle();
    }
  }
}
