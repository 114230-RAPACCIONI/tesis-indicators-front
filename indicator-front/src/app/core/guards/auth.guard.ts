import { Injectable, inject } from '@angular/core';
import { CanActivate, CanActivateFn, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthorizationService } from '../services/authorization.service';
import { ToastService } from '../services/toast.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  private readonly authService = inject(AuthorizationService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // Verificar si el usuario está autenticado
    if (!this.authService.isAuthenticated()) {
      this.toastService.error('Debes iniciar sesión para acceder a esta página');
      this.router.navigate(['/login']);
      return false;
    }

    // Obtener los datos de autorización de la ruta
    const requiredRole = route.data['requiredRole'];
    const requiredPermission = route.data['requiredPermission'];
    const requiredArea = route.data['requiredArea'];

    // Verificar rol requerido
    if (requiredRole && !this.hasRequiredRole(requiredRole)) {
      this.toastService.error('No tienes permisos para acceder a esta página');
      this.router.navigate(['/dashboard']);
      return false;
    }

    // Verificar permiso requerido
    if (requiredPermission && !this.hasRequiredPermission(requiredPermission)) {
      this.toastService.error('No tienes permisos para acceder a esta página');
      this.router.navigate(['/dashboard']);
      return false;
    }

    // Verificar área requerida
    if (requiredArea && !this.authService.hasAccessToArea(requiredArea)) {
      this.toastService.error('No tienes acceso a esta área');
      this.router.navigate(['/dashboard']);
      return false;
    }

    return true;
  }

  private hasRequiredRole(requiredRole: string): boolean {
    switch (requiredRole) {
      case 'admin':
        return this.authService.isAdmin();
      case 'gestor':
        return this.authService.isAdmin() || this.authService.isGestor();
      case 'user':
        return this.authService.isAuthenticated();
      default:
        return true;
    }
  }

  private hasRequiredPermission(permission: string): boolean {
    switch (permission) {
      case 'viewUsers':
        return this.authService.canViewUsers();
      case 'createUsers':
        return this.authService.canCreateUsers();
      case 'editUsers':
        return this.authService.canEditUsers();
      case 'deleteUsers':
        return this.authService.canDeleteUsers();
      case 'viewAreas':
        return this.authService.canViewAreas();
      case 'createAreas':
        return this.authService.canCreateAreas();
      case 'editAreas':
        return this.authService.canEditAreas();
      case 'deleteAreas':
        return this.authService.canDeleteAreas();
      case 'viewIndicators':
        return this.authService.canViewIndicators();
      case 'createIndicators':
        return this.authService.canCreateIndicators();
      case 'editIndicators':
        return this.authService.canEditIndicators();
      case 'deleteIndicators':
        return this.authService.canDeleteIndicators();
      case 'viewIndicatorRecords':
        return this.authService.canViewIndicatorRecords();
      case 'createIndicatorRecords':
        return this.authService.canCreateIndicatorRecords();
      case 'editIndicatorRecords':
        return this.authService.canEditIndicatorRecords();
      case 'deleteIndicatorRecords':
        return this.authService.canDeleteIndicatorRecords();
      case 'viewDashboard':
        return this.authService.canViewDashboard();
      case 'viewReports':
        return this.authService.canViewReports();
      case 'exportData':
        return this.authService.canExportData();
      case 'viewNotifications':
        return this.authService.canViewNotifications();
      case 'manageNotifications':
        return this.authService.canManageNotifications();
      case 'viewNotificationHistory':
        return this.authService.canViewNotificationHistory();
      case 'createNotifications':
        return this.authService.canCreateNotifications();
      case 'editNotifications':
        return this.authService.canEditNotifications();
      case 'deleteNotifications':
        return this.authService.canDeleteNotifications();
      case 'viewNotificationPreferences':
        return this.authService.canViewNotificationPreferences();
      case 'editNotificationPreferences':
        return this.authService.canEditNotificationPreferences();
      case 'viewNotificationAnalytics':
        return this.authService.canViewNotificationAnalytics();
      default:
        return true;
    }
  }
}

// Funciones de guard para usar en las rutas
export const canActivate: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const guard = inject(AuthGuard);
  return guard.canActivate(route, state);
};

export const requireAdmin: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthorizationService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (!authService.isAuthenticated()) {
    toastService.error('Debes iniciar sesión para acceder a esta página');
    router.navigate(['/login']);
    return false;
  }

  if (!authService.isAdmin()) {
    toastService.error('Solo los administradores pueden acceder a esta página');
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};

export const requireGestor: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthorizationService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (!authService.isAuthenticated()) {
    toastService.error('Debes iniciar sesión para acceder a esta página');
    router.navigate(['/login']);
    return false;
  }

  if (!authService.isAdmin() && !authService.isGestor()) {
    toastService.error('No tienes permisos para acceder a esta página');
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};

export const requireAuth: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthorizationService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (!authService.isAuthenticated()) {
    toastService.error('Debes iniciar sesión para acceder a esta página');
    router.navigate(['/login']);
    return false;
  }

  return true;
};

// Guards específicos para notificaciones
export const requireNotificationAccess: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthorizationService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (!authService.isAuthenticated()) {
    toastService.error('Debes iniciar sesión para acceder a las notificaciones');
    router.navigate(['/login']);
    return false;
  }

  if (!authService.canViewNotifications()) {
    toastService.error('No tienes permisos para ver notificaciones');
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};

export const requireNotificationManagement: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthorizationService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (!authService.isAuthenticated()) {
    toastService.error('Debes iniciar sesión para gestionar notificaciones');
    router.navigate(['/login']);
    return false;
  }

  if (!authService.canManageNotifications()) {
    toastService.error('No tienes permisos para gestionar notificaciones');
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};

export const requireNotificationHistory: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthorizationService);
  const router = inject(Router);
  const toastService = inject(ToastService);

  if (!authService.isAuthenticated()) {
    toastService.error('Debes iniciar sesión para ver el historial de notificaciones');
    router.navigate(['/login']);
    return false;
  }

  if (!authService.canViewNotificationHistory()) {
    toastService.error('No tienes permisos para ver el historial de notificaciones');
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
}; 