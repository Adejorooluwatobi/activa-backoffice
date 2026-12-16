import { Routes } from '@angular/router';
import { LayoutComponent } from './shared/layout/layout';
import { adminChildGuard, adminGuard } from './guards/admin.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login').then(m => m.LoginComponent),
    title: 'SuperAdmin Access Portal — Activa Backoffice'
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [adminGuard],
    canActivateChild: [adminChildGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent),
        title: 'Platform Dashboard — Activa Backoffice'
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/users/users').then(m => m.UsersComponent),
        title: 'User Directory — Activa Backoffice'
      },
      {
        path: 'groups',
        loadComponent: () => import('./pages/groups/groups').then(m => m.GroupsComponent),
        title: 'Groups Oversight — Activa Backoffice'
      },
      {
        path: 'messaging',
        loadComponent: () => import('./pages/messaging/messaging').then(m => m.MessagingOversightComponent),
        title: 'Chat & Media Oversight — Activa Backoffice'
      },
      {
        path: 'trends',
        loadComponent: () => import('./pages/trends/trends').then(m => m.TrendsGovernanceComponent),
        title: 'Trends & #Hashtags — Activa Backoffice'
      },
      {
        path: 'moderation',
        loadComponent: () => import('./pages/moderation/moderation').then(m => m.ModerationComponent),
        title: 'Moderation Queue — Activa Backoffice'
      },
      {
        path: 'surveys',
        loadComponent: () => import('./pages/surveys/surveys').then(m => m.SurveysComponent),
        title: 'Survey & Recommendation Studio — Activa Backoffice'
      },
      {
        path: 'audit-logs',
        loadComponent: () => import('./pages/audit-logs/audit-logs').then(m => m.AuditLogsComponent),
        title: 'Security Audit Logs — Activa Backoffice'
      },
      {
        path: 'settings',
        loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsComponent),
        title: 'Platform Settings — Activa Backoffice'
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
