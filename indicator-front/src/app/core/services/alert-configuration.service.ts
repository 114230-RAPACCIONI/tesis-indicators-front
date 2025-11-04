import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environmets/environment';
import { ApiResponse } from '../models/area.model';

// Interfaces basadas en los DTOs del backend
export interface AlertConfigurationDto {
  id: number;
  indicatorId: number;
  indicatorName?: string;
  areaId?: number;
  areaName?: string;
  alertType: AlertType;
  defaultSeverity: AlertSeverity;
  minThreshold?: number;
  maxThreshold?: number;
  deviationPercentage?: number;
  isActive: boolean;
  autoNotify: boolean;
  sendEmail: boolean;
  escalationHours?: number;
  escalationSeverity?: AlertSeverity;
  description?: string;
  createdByUserId?: number;
  createdByUserName?: string;
  createdDate: string;
  lastUpdatedAt?: string;
}

export interface CreateAlertConfigurationDto {
  indicatorId: number;
  areaId?: number;
  alertType: AlertType;
  defaultSeverity: AlertSeverity;
  minThreshold?: number;
  maxThreshold?: number;
  deviationPercentage?: number;
  isActive?: boolean;
  autoNotify?: boolean;
  sendEmail?: boolean;
  escalationHours?: number;
  escalationSeverity?: AlertSeverity;
  description?: string;
}

export interface UpdateAlertConfigurationDto {
  alertType?: AlertType;
  defaultSeverity?: AlertSeverity;
  minThreshold?: number;
  maxThreshold?: number;
  deviationPercentage?: number;
  isActive?: boolean;
  autoNotify?: boolean;
  sendEmail?: boolean;
  escalationHours?: number;
  escalationSeverity?: AlertSeverity;
  description?: string;
}

export enum AlertType {
  OutOfRange = 'OutOfRange',
  NotRecorded = 'NotRecorded',
  NegativeTrend = 'NegativeTrend',
  TargetNotMet = 'TargetNotMet',
  AnomalyDetected = 'AnomalyDetected'
}

export enum AlertSeverity {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Critical = 'Critical'
}

export interface AlertConfigurationFilter {
  areaId?: number;
  indicatorId?: number;
  isActive?: boolean;
  alertType?: AlertType;
  severity?: AlertSeverity;
}

export interface AlertConfigurationResponse {
  success: boolean;
  data: AlertConfigurationDto;
  message?: string;
  statusCode: number;
}

export interface AlertConfigurationListResponse {
  success: boolean;
  data: AlertConfigurationDto[];
  message?: string;
  statusCode: number;
}

@Injectable({
  providedIn: 'root'
})
export class AlertConfigurationService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.indicatorApiUrl}/alertconfiguration`;

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Obtener todas las configuraciones de alertas
   */
  getAll(): Observable<AlertConfigurationListResponse> {
    return this.http.get<AlertConfigurationListResponse>(this.baseUrl, {
      headers: this.getHeaders()
    });
  }

  /**
   * Obtener configuración por ID
   */
  getById(id: number): Observable<AlertConfigurationResponse> {
    return this.http.get<AlertConfigurationResponse>(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Obtener configuraciones activas
   */
  getActive(): Observable<AlertConfigurationListResponse> {
    return this.http.get<AlertConfigurationListResponse>(`${this.baseUrl}/active`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Obtener configuraciones por área
   */
  getByArea(areaId: number): Observable<AlertConfigurationListResponse> {
    return this.http.get<AlertConfigurationListResponse>(`${this.baseUrl}/area/${areaId}`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Obtener configuración por indicador
   */
  getByIndicator(indicatorId: number, areaId?: number): Observable<AlertConfigurationResponse> {
    let url = `${this.baseUrl}/indicator/${indicatorId}`;
    if (areaId) {
      url += `?areaId=${areaId}`;
    }
    return this.http.get<AlertConfigurationResponse>(url, {
      headers: this.getHeaders()
    });
  }

  /**
   * Crear nueva configuración de alerta
   */
  create(dto: CreateAlertConfigurationDto): Observable<AlertConfigurationResponse> {
    return this.http.post<AlertConfigurationResponse>(this.baseUrl, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Actualizar configuración de alerta
   */
  update(id: number, dto: UpdateAlertConfigurationDto): Observable<AlertConfigurationResponse> {
    return this.http.put<AlertConfigurationResponse>(`${this.baseUrl}/${id}`, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Eliminar configuración de alerta
   */
  delete(id: number): Observable<{ success: boolean; message?: string }> {
    return this.http.delete<{ success: boolean; message?: string }>(`${this.baseUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Obtener configuraciones con filtros
   */
  getWithFilters(filter: AlertConfigurationFilter): Observable<AlertConfigurationListResponse> {
    const params = new URLSearchParams();
    
    if (filter.areaId) params.append('areaId', filter.areaId.toString());
    if (filter.indicatorId) params.append('indicatorId', filter.indicatorId.toString());
    if (filter.isActive !== undefined) params.append('isActive', filter.isActive.toString());
    if (filter.alertType) params.append('alertType', filter.alertType);
    if (filter.severity) params.append('severity', filter.severity);

    return this.http.get<AlertConfigurationListResponse>(`${this.baseUrl}?${params.toString()}`, {
      headers: this.getHeaders()
    });
  }

  /**
   * Activar/desactivar configuración
   */
  toggleActive(id: number, isActive: boolean): Observable<AlertConfigurationResponse> {
    return this.update(id, { isActive });
  }

  /**
   * Duplicar configuración
   */
  duplicate(id: number, newIndicatorId?: number): Observable<CreateAlertConfigurationDto> {
    return this.getById(id).pipe(
      map(response => {
        if (response.success && response.data) {
          const original = response.data;
          const duplicateDto: CreateAlertConfigurationDto = {
            indicatorId: newIndicatorId || original.indicatorId,
            areaId: original.areaId,
            alertType: original.alertType,
            defaultSeverity: original.defaultSeverity,
            minThreshold: original.minThreshold,
            maxThreshold: original.maxThreshold,
            deviationPercentage: original.deviationPercentage,
            isActive: false, // Duplicado inactivo por defecto
            autoNotify: original.autoNotify,
            sendEmail: original.sendEmail,
            escalationHours: original.escalationHours,
            escalationSeverity: original.escalationSeverity,
            description: `${original.description} (Copia)`
          };
          return duplicateDto;
        }
        throw new Error('No se pudo obtener la configuración original');
      })
    );
  }

  /**
   * Obtener estadísticas de configuraciones
   */
  getStatistics(): Observable<{
    total: number;
    active: number;
    inactive: number;
    byType: Record<AlertType, number>;
    bySeverity: Record<AlertSeverity, number>;
  }> {
    return this.getAll().pipe(
      map(response => {
        if (response.success && response.data) {
          const configs = response.data;
          const stats = {
            total: configs.length,
            active: configs.filter(c => c.isActive).length,
            inactive: configs.filter(c => !c.isActive).length,
            byType: {} as Record<AlertType, number>,
            bySeverity: {} as Record<AlertSeverity, number>
          };

          // Contar por tipo
          Object.values(AlertType).forEach(type => {
            stats.byType[type] = configs.filter(c => c.alertType === type).length;
          });

          // Contar por severidad
          Object.values(AlertSeverity).forEach(severity => {
            stats.bySeverity[severity] = configs.filter(c => c.defaultSeverity === severity).length;
          });

          return stats;
        }
        return {
          total: 0,
          active: 0,
          inactive: 0,
          byType: {} as Record<AlertType, number>,
          bySeverity: {} as Record<AlertSeverity, number>
        };
      })
    );
  }

  // ==================== CONFIGURACIÓN GENERAL ====================

  /**
   * Obtener configuración general del sistema de alertas
   */
  getGeneralConfiguration(): Observable<ApiResponse<GeneralConfigurationDto>> {
    return this.http.get<ApiResponse<GeneralConfigurationDto>>(`${this.baseUrl}/general`);
  }

  /**
   * Guardar configuración general del sistema de alertas
   */
  saveGeneralConfiguration(config: CreateGeneralConfigurationDto): Observable<ApiResponse<GeneralConfigurationDto>> {
    return this.http.post<ApiResponse<GeneralConfigurationDto>>(`${this.baseUrl}/general`, config);
  }

  /**
   * Restaurar configuración general a valores por defecto
   */
  restoreGeneralConfiguration(): Observable<ApiResponse<GeneralConfigurationDto>> {
    return this.http.post<ApiResponse<GeneralConfigurationDto>>(`${this.baseUrl}/general/restore`, {});
  }

  // ==================== CONFIGURACIÓN DE NOTIFICACIONES ====================

  /**
   * Obtener configuración de notificaciones del sistema de alertas
   */
  getNotificationConfiguration(): Observable<ApiResponse<NotificationConfigurationDto>> {
    return this.http.get<ApiResponse<NotificationConfigurationDto>>(`${this.baseUrl}/notifications`);
  }

  /**
   * Guardar configuración de notificaciones del sistema de alertas
   */
  saveNotificationConfiguration(config: CreateNotificationConfigurationDto): Observable<ApiResponse<NotificationConfigurationDto>> {
    return this.http.post<ApiResponse<NotificationConfigurationDto>>(`${this.baseUrl}/notifications`, config);
  }

  /**
   * Restaurar configuración de notificaciones a valores por defecto
   */
  restoreNotificationConfiguration(): Observable<ApiResponse<NotificationConfigurationDto>> {
    return this.http.post<ApiResponse<NotificationConfigurationDto>>(`${this.baseUrl}/notifications/restore`, {});
  }

  /**
   * Enviar notificación de prueba
   */
  testNotification(testData: TestNotificationDto): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(`${this.baseUrl}/notifications/test`, testData);
  }
}

// Interfaces para configuración general
export interface GeneralConfigurationDto {
  id: number;
  activarAlertas: boolean;
  frecuenciaVerificacion: number;
  retencionAlertas: number;
  autoEscalacion: boolean;
  tiempoEscalacion?: number;
  modoPrueba: boolean;
  fechaActualizacion?: string;
  usuarioActualizacion?: number;
}

export interface CreateGeneralConfigurationDto {
  activarAlertas: boolean;
  frecuenciaVerificacion: number;
  retencionAlertas: number;
  autoEscalacion: boolean;
  tiempoEscalacion?: number;
  modoPrueba: boolean;
}

// Interfaces para configuración de notificaciones
export interface NotificationConfigurationDto {
  id: number;
  notificacionesEmail: boolean;
  notificacionesSMS: boolean;
  notificacionesPush: boolean;
  notificacionesWebhook: boolean;
  emailDestinatarios?: string;
  telefonosSMS?: string;
  urlWebhook?: string;
  horarioNotificaciones: string;
  fechaActualizacion?: string;
  usuarioActualizacion?: number;
}

export interface CreateNotificationConfigurationDto {
  notificacionesEmail: boolean;
  notificacionesSMS: boolean;
  notificacionesPush: boolean;
  notificacionesWebhook: boolean;
  emailDestinatarios?: string;
  telefonosSMS?: string;
  urlWebhook?: string;
  horarioNotificaciones: string;
}

// Interface para probar notificaciones
export interface TestNotificationDto {
  tipoNotificacion: string;
  mensajePrueba?: string;
  destinatario?: string;
}
