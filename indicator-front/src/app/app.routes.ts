import { Routes } from '@angular/router';

export const routes: Routes = [
  // Login
  { path: 'login', loadComponent: () =>
      import('./modules/auth/login/login.component').then(m => m.LoginComponent) },

  // Registro
  { path: 'register', loadComponent: () =>
      import('./modules/auth/register/register.component').then(m => m.RegisterComponent) },

  // Rutas protegidas
  { path: '', loadComponent: () =>
      import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      // Dashboard
      { path: 'dashboard', loadComponent: () =>
          import('./business/dashboard/dashboard.component').then(m => m.DashboardComponent) },

      // Usuarios
      { path: 'usuarios', loadComponent: () =>
          import('./business/usuarios/user-list/user-list.component').then(m => m.UserListComponent) },

      { path: 'usuarios/nuevo', loadComponent: () =>
          import('./business/usuarios/user-create/user-create.component').then(m => m.UserCreateComponent) },

      { path: 'usuarios/:id/ver', loadComponent: () =>
          import('./business/usuarios/user-update/user-update.component').then(m => m.UserUpdateComponent) },


      // Áreas
      { path: 'areas', loadComponent: () =>
          import('./business/areas/area-list/area-list.component').then(m => m.AreaListComponent) },


      { path: 'areas/nuevo', loadComponent: () =>
          import('./business/areas/area-create/area-create.component').then(m => m.AreaCreateComponent) },

      { path: 'areas/:id/ver', loadComponent: () =>
          import('./business/areas/area-update/area-update.component').then(m => m.AreaUpdateComponent) },

      // Profile (mantener si lo necesitas)
      { path: 'profile', loadComponent: () =>
          import('./business/profile/profile.component').then(m => m.ProfileComponent) },

      // Tables (mantener si lo necesitas)
      { path: 'tables', loadComponent: () =>
          import('./business/tables/tables.component').then(m => m.TablesComponent) },

      // Redirección por defecto
      { path: '', redirectTo: 'dashboard', pathMatch: "full"}
    ]
  },

  // Redirección por defecto a login
  // { path: '**', redirectTo: 'login' }
];
