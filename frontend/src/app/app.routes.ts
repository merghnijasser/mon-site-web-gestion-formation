import { Routes } from '@angular/router';

export const routes: Routes = [
  { 
    path: 'login', 
    loadComponent: () => import('./components/login/login.component').then(c => c.LoginComponent)
  },
  { 
    path: 'register', 
    loadComponent: () => import('./components/register/register.component').then(c => c.RegisterComponent)
  },
  { 
    path: 'apprenant', 
    loadComponent: () => import('./components/apprenant/apprenant.component').then(c => c.ApprenantComponent)
  },
  { 
    path: 'formateur', 
    loadComponent: () => import('./components/formateur/formateur.component').then(c => c.FormateurComponent)
  },
  { 
    path: 'admin',
    loadComponent: () => import('./components/admin/admin.component').then(c => c.AdminComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./components/admin/dashboard/dashboard.component').then(c => c.DashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./components/admin/users/users.component').then(c => c.UsersComponent)
      },
          {
        path: 'inscriptions',
        loadComponent: () => import('./components/admin/inscriptions/inscriptions.component').then(c => c.InscriptionsComponent)
      },
      {
        path: 'formations',
        loadComponent: () => import('./components/admin/formations/formations.component').then(c => c.FormationsComponent)
      },
      {
        path: 'statistics',
        loadComponent: () => import('./components/admin/statistics/statistics.component').then(c => c.StatisticsComponent)
      },
      {
        path: '**',
        redirectTo: 'dashboard'
      }
    ]
  },
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login' }
];