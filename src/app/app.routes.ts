import { Routes } from '@angular/router';
import { LoginComponent } from './auth/components/login/login.component';
import { guardGuard } from './auth/auth-guard/guard.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () =>
      import('./auth/components/login/login.component').then(
        (c) => c.LoginComponent
      ),
  },
  {
    path: 'task-list',
    loadComponent: () =>
      import('./tasks/components/task-list/task-list.component').then(
        (c) => c.TaskListComponent
      ),
    canActivate: [guardGuard],
  },
  {
    path: 'edit/:id',
    loadComponent: () =>
      import('./tasks/components/edit/edit.component').then(
        (c) => c.EditComponent
      ),
    canActivate: [guardGuard],
  },
  {
    path: 'add',
    loadComponent: () =>
      import('./tasks/components/add/add.component').then(
        (c) => c.AddComponent
      ),
    canActivate: [guardGuard],
  },
  { path: '**', component: LoginComponent },
];
