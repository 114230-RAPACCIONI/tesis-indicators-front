import {Routes} from '@angular/router';
import { requireAdmin, requireGestor, requireAuth, requireNotificationAccess, requireNotificationManagement, requireNotificationHistory } from './core/guards/auth.guard';

export const routes: Routes = [
  // Rutas públicas - Términos y Condiciones y FAQ
  {
    path: 'terms', loadComponent: () =>
      import('./shared/components/terms-and-conditions/terms-and-conditions.component').then(m => m.TermsAndConditionsComponent)
  },
  {
    path: 'faq', loadComponent: () =>
      import('./shared/components/faq/faq.component').then(m => m.FaqComponent)
  },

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
    canActivate: [requireAuth],
    children: [
      // Dashboard
      {
        path: 'dashboard', loadComponent: () =>
          import('./business/dashboard/dashboard.component').then(m => m.DashboardComponent),
        data: { requiredPermission: 'viewDashboard' }
      },

      // Prueba de Notificaciones
      {
        path: 'notification-test', loadComponent: () =>
          import('./business/notification-test/notification-test.component').then(m => m.NotificationTestComponent),
        data: { requiredPermission: 'viewDashboard' }
      },

      // Notificaciones
      {
        path: 'notifications', 
        loadComponent: () =>
          import('./business/notificaciones/notificaciones.component').then(m => m.NotificacionesComponent),
        canActivate: [requireNotificationAccess],
        data: { requiredPermission: 'viewNotifications' }
      },
      {
        path: 'notifications/scheduled', 
        loadComponent: () =>
          import('./business/notificaciones/scheduled-notifications/scheduled-notifications.component').then(m => m.ScheduledNotificationsComponent),
        canActivate: [requireNotificationManagement],
        data: { requiredPermission: 'manageNotifications' }
      },
      {
        path: 'notifications/history', 
        loadComponent: () =>
          import('./business/notificaciones/notification-history/notification-history.component').then(m => m.NotificationHistoryComponent),
        canActivate: [requireNotificationHistory],
        data: { requiredPermission: 'viewNotificationHistory' }
      },
      {
        path: 'notifications/reminders', 
        loadComponent: () =>
          import('./business/notificaciones/reminders/reminders.component').then(m => m.RemindersComponent),
        canActivate: [requireNotificationManagement],
        data: { requiredPermission: 'manageNotifications' }
      },
      // {
      //   path: 'notifications/configuration', 
      //   loadComponent: () =>
      //     import('./business/notificaciones/notification-configuration/notification-configuration.component').then(m => m.NotificationConfigurationComponent),
      //   canActivate: [requireNotificationManagement],
      //   data: { requiredPermission: 'manageNotifications' }
      // },
      {
        path: 'notifications/preferences', 
        loadComponent: () =>
          import('./business/preferencias/preferencias.component').then(m => m.PreferenciasComponent),
        canActivate: [requireAuth],
        data: { requiredPermission: 'viewNotificationPreferences' }
      },
      {
        path: 'notifications/analytics', 
        loadComponent: () =>
          import('./business/notificaciones/notification-analytics/notification-analytics.component').then(m => m.NotificationAnalyticsComponent),
        canActivate: [requireNotificationManagement],
        data: { requiredPermission: 'viewNotificationAnalytics' }
      },

      // Reportes - Solo Admin y Gestor
      {
        path: 'reportes', loadComponent: () =>
          import('./business/reports/reports.component').then(m => m.ReportsComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewReports' }
      },

      // Roles - Solo Admin
      {
        path: 'roles', loadComponent: () =>
          import('./business/roles/role-list/role-list.component').then(m => m.RoleListComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'manageRoles' }
      },
      {
        path: 'roles/nuevo', loadComponent: () =>
          import('./business/roles/role-create/role-create.component').then(m => m.RoleCreateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'createRoles' }
      },
      {
        path: 'roles/ver/:id', loadComponent: () =>
          import('./business/roles/role-detail/role-detail.component').then(m => m.RoleDetailComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'viewRoles' }
      },
      {
        path: 'roles/editar/:id', loadComponent: () =>
          import('./business/roles/role-update/role-update.component').then(m => m.RoleUpdateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editRoles' }
      },

      // Asistente - Todos los usuarios autenticados
      {
        path: 'asistente', loadComponent: () =>
          import('./business/assistant/assistant.component').then(m => m.AssistantComponent),
        data: { requiredPermission: 'useAssistant' }
      },

      // Usuarios - Solo Admin y Gestor
      {
        path: 'usuarios', loadComponent: () =>
          import('./business/usuarios/user-list/user-list.component').then(m => m.UserListComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewUsers' }
      },

      {
        path: 'usuarios/ver/:id', loadComponent: () =>
          import('./business/usuarios/user-detail/user-detail.component').then(m => m.UserDetailComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewUsers' }
      },
      {
        path: 'usuarios/editar/:id', loadComponent: () =>
          import('./business/usuarios/user-update/user-update.component').then(m => m.UserUpdateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editUsers' }
      },
      {
        path: 'usuarios/:id/edit', loadComponent: () =>
          import('./business/usuarios/user-update/user-update.component').then(m => m.UserUpdateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editUsers' }
      },
      {
        path: 'usuarios/buscar', loadComponent: () =>
          import('./business/usuarios/user-search/user-search.component').then(m => m.UserSearchComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewUsers' }
      },
      {
        path: 'usuarios/seleccionar-para-asignar', loadComponent: () =>
          import('./business/usuarios/user-select-for-assign/user-select-for-assign.component').then(m => m.UserSelectForAssignComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editUsers' }
      },
      {
        path: 'usuarios/asignar-areas/:id', loadComponent: () =>
          import('./business/usuarios/user-assign-areas/user-assign-areas.component').then(m => m.UserAssignAreasComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editUsers' }
      },

      // Áreas - Solo Admin y Gestor
      {
        path: 'areas', loadComponent: () =>
          import('./business/areas/area-list/area-list.component').then(m => m.AreaListComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewAreas' }
      },

      {
        path: 'areas/nuevo', loadComponent: () =>
          import('./business/areas/area-create/area-create.component').then(m => m.AreaCreateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'createAreas' }
      },

      {
        path: 'areas/ver/:id', loadComponent: () =>
          import('./business/areas/area-detail/area-detail.component').then(m => m.AreaDetailComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewAreas' }
      },
      {
        path: 'areas/editar/:id', loadComponent: () =>
          import('./business/areas/area-update/area-update.component').then(m => m.AreaUpdateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editAreas' }
      },
      {
        path: 'areas/:id/edit', loadComponent: () =>
          import('./business/areas/area-update/area-update.component').then(m => m.AreaUpdateComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'editAreas' }
      },


      // Indicadores - Todos los usuarios autenticados
      {
        path: 'indicadores', loadComponent: () =>
          import('./business/indicadores/indicator-list/indicator-list.component').then(m => m.IndicatorListComponent),
        data: { requiredPermission: 'viewIndicators' }
      },
      {
        path: 'indicadores/nuevo', loadComponent: () =>
          import('./business/indicadores/indicator-create/indicator-create.component').then(m => m.IndicatorCreateComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'createIndicators' }
      },
      {
        path: 'indicadores/ver/:id', loadComponent: () =>
          import('./business/indicadores/indicator-detail/indicator-detail.component').then(m => m.IndicatorDetailComponent),
        data: { requiredPermission: 'viewIndicators' }
      },
      {
        path: 'indicadores/editar/:id', loadComponent: () =>
          import('./business/indicadores/indicator-update/indicator-update.component').then(m => m.IndicatorUpdateComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'editIndicators' }
      },
      {
        path: 'indicadores/:id/edit', loadComponent: () =>
          import('./business/indicadores/indicator-update/indicator-update.component').then(m => m.IndicatorUpdateComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'editIndicators' }
      },
      // Registros Indicadores - Todos los usuarios autenticados
      {
        path: 'registro-indicador', loadComponent: () =>
          import('./business/registrosIndicadores/registros-list/registros-list.component').then(m => m.RegistrosListComponent),
        data: { requiredPermission: 'viewIndicatorRecords' }
      },
      {
        path: 'registro-indicador/nuevo', loadComponent: () =>
          import('./business/registrosIndicadores/registros-create/registros-create.component').then(m => m.RegistrosCreateComponent),
        data: { requiredPermission: 'createIndicatorRecords' }
      },
      {
        path: 'registro-indicador/ver/:id', loadComponent: () =>
          import('./business/registrosIndicadores/registros-detail/registros-detail.component').then(m => m.RegistrosDetailComponent),
        data: { requiredPermission: 'viewIndicatorRecords' }
      },
      {
        path: 'registro-indicador/editar/:id', loadComponent: () =>
          import('./business/registrosIndicadores/registros-update/registros-update.component').then(m => m.RegistrosUpdateComponent),
        data: { requiredPermission: 'viewIndicatorRecords' }
      },

      // Registro - Solo Admin
      {
        path: 'registros', loadComponent: () =>
          import('./business/registros/user-activations-list/user-activations-list.component').then(m => m.UserActivationsListComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'viewUsers' }
      },
      {
        path: 'registros/nuevo', loadComponent: () =>
          import('./business/registros/user-register/user-register.component').then(m => m.UserRegisterComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'createUsers' }
      },

      // Análisis Avanzado - Todos los usuarios autenticados
      {
        path: 'analisis', loadComponent: () =>
          import('./business/analisis/analisis.component').then(m => m.AnalisisComponent),
        data: { requiredPermission: 'viewAnalytics' }
      },
      {
        path: 'analisis/kpis-maternidad', loadComponent: () =>
          import('./business/analisis/kpis-maternidad/kpis-maternidad.component').then(m => m.KpisMaternidadComponent),
        data: { requiredPermission: 'viewAnalytics' }
      },
      {
        path: 'analisis/estadisticas', loadComponent: () =>
          import('./business/analisis/estadisticas-avanzadas/estadisticas-avanzadas.component').then(m => m.EstadisticasAvanzadasComponent),
        data: { requiredPermission: 'viewAnalytics' }
      },
      {
        path: 'analisis/tendencias', loadComponent: () =>
          import('./business/analisis/tendencias-temporales/tendencias-temporales.component').then(m => m.TendenciasTemporalesComponent),
        data: { requiredPermission: 'viewAnalytics' }
      },
      {
        path: 'analisis/comparativas', loadComponent: () =>
          import('./business/analisis/comparativas-area/comparativas-area.component').then(m => m.ComparativasAreaComponent),
        data: { requiredPermission: 'viewAnalytics' }
      },

      // Sistema de Alertas - Todos los usuarios autenticados
      {
        path: 'alertas', loadComponent: () =>
          import('./business/alertas/alertas.component').then(m => m.AlertasComponent),
        data: { requiredPermission: 'viewAlerts' }
      },
      {
        path: 'alertas/activas', loadComponent: () =>
          import('./business/alertas/alertas-activas/alertas-activas.component').then(m => m.AlertasActivasComponent),
        data: { requiredPermission: 'viewAlerts' }
      },
      {
        path: 'alertas/historial', loadComponent: () =>
          import('./business/alertas/historial-alertas/historial-alertas.component').then(m => m.HistorialAlertasComponent),
        data: { requiredPermission: 'viewAlerts' }
      },
      {
        path: 'alertas/criticas', loadComponent: () =>
          import('./business/alertas/critical-alerts/critical-alerts.component').then(m => m.CriticalAlertsComponent),
        data: { requiredPermission: 'viewAlerts' }
      },
      {
        path: 'alertas/generadas', loadComponent: () =>
          import('./business/alertas/alertas-generadas/alertas-generadas.component').then(m => m.AlertasGeneradasComponent),
        data: { requiredPermission: 'viewAlerts' }
      },
      {
        path: 'alertas/configuracion', loadComponent: () =>
          import('./business/alertas/configuracion-alertas/configuracion-alertas.component').then(m => m.ConfiguracionAlertasComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'manageAlerts' }
      },

      // Benchmarking - Comparativas con APIs Externas (Solo Admin y Gestor)
      {
        path: 'benchmarking', loadComponent: () =>
          import('./business/benchmarking/benchmarking.component').then(m => m.BenchmarkingComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewAnalytics' }
      },
      {
        path: 'benchmarking/nacional', loadComponent: () =>
          import('./business/benchmarking/comparativa-nacional/comparativa-nacional.component').then(m => m.ComparativaNacionalComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewAnalytics' }
      },
      {
        path: 'benchmarking/internacional', loadComponent: () =>
          import('./business/benchmarking/comparativa-internacional/comparativa-internacional.component').then(m => m.ComparativaInternacionalComponent),
        canActivate: [requireGestor],
        data: { requiredPermission: 'viewAnalytics' }
      },

      // Configuración del Sistema - Solo Admin
      {
        path: 'configuracion', loadComponent: () =>
          import('./business/configuracion/configuracion.component').then(m => m.ConfiguracionComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'manageSystem' }
      },
      {
        path: 'configuracion/general', loadComponent: () =>
          import('./business/configuracion/configuracion-general/configuracion-general.component').then(m => m.ConfiguracionGeneralComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'manageSystem' }
      },
      {
        path: 'configuracion/backup', loadComponent: () =>
          import('./business/configuracion/backup-restauracion/backup-restauracion.component').then(m => m.BackupRestauracionComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'manageSystem' }
      },
      {
        path: 'configuracion/logs', loadComponent: () =>
          import('./business/configuracion/logs-sistema/logs-sistema.component').then(m => m.LogsSistemaComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'manageSystem' }
      },
      {
        path: 'configuracion/import-export', loadComponent: () =>
          import('./business/configuracion/import-export/import-export.component').then(m => m.ImportExportComponent),
        canActivate: [requireAdmin],
        data: { requiredPermission: 'Configuration:Export' }
      },

      // Mi Cuenta - Todos los usuarios autenticados
      {
        path: 'preferencias', loadComponent: () =>
          import('./business/preferencias/preferencias.component').then(m => m.PreferenciasComponent),
        data: { requiredPermission: 'viewProfile' }
      },

      // Profile - Todos los usuarios autenticados (mantener compatibilidad)
      {
        path: 'profile', loadComponent: () =>
          import('./business/profile/profile.component').then(m => m.ProfileComponent)
      },


      // Redirección por defecto
      {path: '', redirectTo: 'dashboard', pathMatch: "full"}
    ]
  },

  // Redirección por defecto a login
  { path: '**', redirectTo: 'login' }
];
