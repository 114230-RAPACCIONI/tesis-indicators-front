import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { UserDto, UserDtoHelper } from '../models/user.model';
import { AreaDto } from '../models/area.model';
import { IndicatorRecordDto } from '../models/indicatorRecord.model';

export interface Permission {
  resource: string;
  action: string;
  areas?: number[];
}

@Injectable({
  providedIn: 'root'
})
export class AuthorizationService {
  private readonly authService = inject(AuthService);

  // Roles del sistema
  private readonly ADMIN_ROLE = 'Administrador';
  private readonly USER_ROLE = 'Usuario';
  private readonly GESTOR_ROLE = 'Gestor';

  /**
   * Obtiene el usuario actual
   */
  getCurrentUser(): UserDto | null {
    return this.authService.getUser();
  }

  /**
   * Verifica si el usuario está autenticado
   */
  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  /**
   * Verifica si el usuario es administrador
   */
  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role?.name === this.ADMIN_ROLE;
  }

  /**
   * Verifica si el usuario es gestor
   */
  isGestor(): boolean {
    const user = this.getCurrentUser();
    return user?.role?.name === this.GESTOR_ROLE;
  }

  /**
   * Verifica si el usuario es usuario regular
   */
  isUser(): boolean {
    const user = this.getCurrentUser();
    return user?.role?.name === this.USER_ROLE;
  }

  /**
   * Obtiene las áreas del usuario actual
   */
  getUserAreas(): AreaDto[] {
    const user = this.getCurrentUser();
    return user ? UserDtoHelper.getAreas(user) : [];
  }

  /**
   * Obtiene los IDs de las áreas del usuario actual
   */
  getUserAreaIds(): number[] {
    const user = this.getCurrentUser();
    if (!user?.userAreas) return [];
    return user.userAreas.map(ua => ua.area.id).filter(id => id !== undefined) as number[];
  }

  /**
   * Verifica si el usuario tiene acceso a un área específica
   */
  hasAccessToArea(areaId: number): boolean {
    if (this.isAdmin()) return true; // Admin tiene acceso a todo
    return this.getUserAreaIds().includes(areaId);
  }

  /**
   * Verifica si el usuario tiene acceso a múltiples áreas
   */
  hasAccessToAreas(areaIds: number[]): boolean {
    if (this.isAdmin()) return true; // Admin tiene acceso a todo
    const userAreaIds = this.getUserAreaIds();
    return areaIds.every(areaId => userAreaIds.includes(areaId));
  }

  /**
   * Verifica si el usuario puede ver usuarios
   */
  canViewUsers(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede crear usuarios
   */
  canCreateUsers(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede editar usuarios
   */
  canEditUsers(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede eliminar usuarios
   */
  canDeleteUsers(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede ver áreas
   */
  canViewAreas(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede crear áreas
   */
  canCreateAreas(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede editar áreas
   */
  canEditAreas(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede eliminar áreas
   */
  canDeleteAreas(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede ver indicadores
   */
  canViewIndicators(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede crear indicadores
   */
  canCreateIndicators(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede editar indicadores
   */
  canEditIndicators(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede eliminar indicadores
   */
  canDeleteIndicators(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede ver registros de indicadores
   */
  canViewIndicatorRecords(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede crear registros de indicadores
   */
  canCreateIndicatorRecords(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede editar registros de indicadores
   */
  canEditIndicatorRecords(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede eliminar registros de indicadores
   */
  canDeleteIndicatorRecords(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede ver el dashboard
   */
  canViewDashboard(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede ver reportes
   */
  canViewReports(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede exportar datos
   */
  canExportData(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Filtra elementos basados en las áreas del usuario
   */
  filterByUserAreas<T extends { areaId?: number; area?: AreaDto }>(items: T[]): T[] {
    if (this.isAdmin()) return items; // Admin ve todo

    const userAreaIds = this.getUserAreaIds();
    return items.filter(item => {
      const itemAreaId = item.areaId || item.area?.id;
      return itemAreaId && userAreaIds.includes(itemAreaId);
    });
  }

  /**
   * Filtra indicadores basados en las áreas del usuario
   */
  filterIndicatorsByUserAreas<T extends { areaId?: number; area?: AreaDto }>(indicators: T[]): T[] {
    return this.filterByUserAreas(indicators);
  }

  /**
   * Filtra registros de indicadores basados en las áreas del usuario
   * Nota: Los registros de indicadores no tienen área directamente,
   * por lo que por ahora mostramos todos los registros para usuarios autenticados
   */
  filterIndicatorRecordsByUserAreas(records: IndicatorRecordDto[]): IndicatorRecordDto[] {
    if (this.isAdmin()) return records; // Admin ve todo

    // Por ahora, todos los usuarios autenticados pueden ver los registros
    // En el futuro, esto podría filtrarse basándose en el indicador asociado
    return records;
  }

  /**
   * Obtiene el nombre del rol del usuario actual
   */
  getCurrentUserRoleName(): string {
    const user = this.getCurrentUser();
    return user?.role?.name || 'Sin rol';
  }

  /**
   * Obtiene los nombres de las áreas del usuario actual
   */
  getCurrentUserAreaNames(): string[] {
    const user = this.getCurrentUser();
    return user ? UserDtoHelper.getAreaNames(user) : [];
  }

  /**
   * Verifica si el usuario tiene múltiples áreas asignadas
   */
  hasMultipleAreas(): boolean {
    return this.getUserAreaIds().length > 1;
  }

  /**
   * Obtiene el área principal del usuario (la primera asignada)
   */
  getPrimaryArea(): AreaDto | null {
    const areas = this.getUserAreas();
    return areas.length > 0 ? areas[0] : null;
  }

  /**
   * Verifica si el usuario puede gestionar roles
   */
  canManageRoles(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede ver roles
   */
  canViewRoles(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede crear roles
   */
  canCreateRoles(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede editar roles
   */
  canEditRoles(): boolean {
    return this.isAdmin();
  }

  /**
   * Verifica si el usuario puede eliminar roles
   */
  canDeleteRoles(): boolean {
    return this.isAdmin();
  }

  // ===== PERMISOS DE NOTIFICACIONES =====

  /**
   * Verifica si el usuario puede ver notificaciones
   */
  canViewNotifications(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede gestionar notificaciones
   */
  canManageNotifications(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede ver el historial de notificaciones
   */
  canViewNotificationHistory(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede crear notificaciones
   */
  canCreateNotifications(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede editar notificaciones
   */
  canEditNotifications(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede eliminar notificaciones
   */
  canDeleteNotifications(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede ver preferencias de notificaciones
   */
  canViewNotificationPreferences(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede editar preferencias de notificaciones
   */
  canEditNotificationPreferences(): boolean {
    return this.isAuthenticated();
  }

  /**
   * Verifica si el usuario puede ver analytics de notificaciones
   */
  canViewNotificationAnalytics(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede enviar notificaciones de prueba
   */
  canSendTestNotifications(): boolean {
    return this.isAdmin() || this.isGestor();
  }

  /**
   * Verifica si el usuario puede configurar notificaciones del sistema
   */
  canConfigureSystemNotifications(): boolean {
    return this.isAdmin();
  }
}
