import {Routes} from '@angular/router';

export const routes: Routes = [
  // Login
  {
    path: 'login', loadComponent: () =>
      import('./modules/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'change-password', loadComponent: () =>
      import('./modules/auth/change-password/change-password.component').then(m => m.ChangePasswordComponent)
  },

  {
    path: 'forgot-password', loadComponent: () =>
      import('./modules/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent)
  },

  // Registro
  {
    path: 'complete-registration', loadComponent: () =>
      import('./business/registros/user-complete/user-complete.component').then(m => m.UserCompleteComponent)
  },


  // Rutas protegidas
  {
    path: '', loadComponent: () =>
      import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      // Dashboard
      {
        path: 'dashboard', loadComponent: () =>
          import('./business/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },

      // Usuarios
      {
        path: 'usuarios', loadComponent: () =>
          import('./business/usuarios/user-list/user-list.component').then(m => m.UserListComponent)
      },

      {
        path: 'usuarios/ver/:id', loadComponent: () =>
          import('./business/usuarios/user-detail/user-detail.component').then(m => m.UserDetailComponent)
      },
      {
        path: 'usuarios/editar/:id', loadComponent: () =>
          import('./business/usuarios/user-update/user-update.component').then(m => m.UserUpdateComponent)
      },
      {
        path: 'usuarios/:id/edit', loadComponent: () =>
          import('./business/usuarios/user-update/user-update.component').then(m => m.UserUpdateComponent)
      },

      // Áreas
      {
        path: 'areas', loadComponent: () =>
          import('./business/areas/area-list/area-list.component').then(m => m.AreaListComponent)
      },

      {
        path: 'areas/nuevo', loadComponent: () =>
          import('./business/areas/area-create/area-create.component').then(m => m.AreaCreateComponent)
      },

      {
        path: 'areas/ver/:id', loadComponent: () =>
          import('./business/areas/area-detail/area-detail.component').then(m => m.AreaDetailComponent)
      },
      {
        path: 'areas/editar/:id', loadComponent: () =>
          import('./business/areas/area-update/area-update.component').then(m => m.AreaUpdateComponent)
      },
      {
        path: 'areas/:id/edit', loadComponent: () =>
          import('./business/areas/area-update/area-update.component').then(m => m.AreaUpdateComponent)
      },


      // Indicadores
      {
        path: 'indicadores', loadComponent: () =>
          import('./business/indicadores/indicator-list/indicator-list.component').then(m => m.IndicatorListComponent)
      },
      {
        path: 'indicadores/nuevo', loadComponent: () =>
          import('./business/indicadores/indicator-create/indicator-create.component').then(m => m.IndicatorCreateComponent)
      },
      {
        path: 'indicadores/ver/:id', loadComponent: () =>
          import('./business/indicadores/indicator-detail/indicator-detail.component').then(m => m.IndicatorDetailComponent)
      },
      {
        path: 'indicadores/editar/:id', loadComponent: () =>
          import('./business/indicadores/indicator-update/indicator-update.component').then(m => m.IndicatorUpdateComponent)
      },
      {
        path: 'indicadores/:id/edit', loadComponent: () =>
          import('./business/indicadores/indicator-update/indicator-update.component').then(m => m.IndicatorUpdateComponent)
      },
      // Registros Indicadores
      {
        path: 'registro-indicador', loadComponent: () =>
          import('./business/registrosIndicadores/registros-list/registros-list.component').then(m => m.RegistrosListComponent)
      },
      {
        path: 'registro-indicador/nuevo', loadComponent: () =>
          import('./business/registrosIndicadores/registros-create/registros-create.component').then(m => m.RegistrosCreateComponent)
      },
      {
        path: 'registro-indicador/ver/:id', loadComponent: () =>
          import('./business/registrosIndicadores/registros-detail/registros-detail.component').then(m => m.RegistrosDetailComponent)
      },

      // Registro
      {
        path: 'registros', loadComponent: () =>
          import('./business/registros/user-activations-list/user-activations-list.component').then(m => m.UserActivationsListComponent)
      },
      {
        path: 'registros/nuevo', loadComponent: () =>
          import('./business/registros/user-register/user-register.component').then(m => m.UserRegisterComponent)
      },

      // Profile (mantener si lo necesitas)
      {
        path: 'profile', loadComponent: () =>
          import('./business/profile/profile.component').then(m => m.ProfileComponent)
      },


      // Redirección por defecto
      {path: '', redirectTo: 'dashboard', pathMatch: "full"}
    ]
  },

  // Redirección por defecto a login
  // { path: '**', redirectTo: 'login' }
];
