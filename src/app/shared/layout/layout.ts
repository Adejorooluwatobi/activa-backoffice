import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header';
import { SidebarComponent } from '../sidebar/sidebar';
import { ToastContainerComponent } from '../modals/toast-container.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, HeaderComponent, SidebarComponent, ToastContainerComponent],
  templateUrl: './layout.html',
  host: {
    class: 'fixed inset-0 h-screen w-screen overflow-hidden flex flex-col'
  }
})
export class LayoutComponent {}
