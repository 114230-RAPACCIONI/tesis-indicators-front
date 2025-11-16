import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { ApiResponse } from '../models/area.model';

// Interfaces basadas en los DTOs del backend
export interface SystemConfigurationDto {
  id: number;
  // Configuración de la Aplicación
  nombreHospital: string;
  codigoHospital: string;
  zonaHoraria: string;
  idioma: string;
  moneda: string;
  formatoFecha: string;
  // Configuración de Notificaciones
  emailNotificaciones?: string;
  telefonoNotificaciones?: string;
  frecuenciaReportes?: string;
  horaReportes?: string;
  emailHabilitado: boolean;
  smsHabilitado: boolean;
  pushHabilitado: boolean;
  reportesAutomaticos: boolean;
  // Configuración de Seguridad
  tiempoSesion: number;
  intentosMaximos: number;
  longitudMinima: number;
  diasExpiracion: number;
  autenticacionDosFactores: boolean;
  registroActividad: boolean;
  bloqueoIP: boolean;
  cifradoDatos: boolean;
  // Configuración de Rendimiento
  tiempoCache: number;
  maximoRegistros: number;
  tiempoBackup: number;
  retencionLogs: number;
  compresionDatos: boolean;
  optimizacionAutomatica: boolean;
  limpiezaAutomatica: boolean;
  monitoreoRendimiento: boolean;
  fechaActualizacion?: string;
  usuarioActualizacion?: number;
}

export interface CreateSystemConfigurationDto {
  // Configuración de la Aplicación
  nombreHospital?: string;
  codigoHospital?: string;
  zonaHoraria?: string;
  idioma?: string;
  moneda?: string;
  formatoFecha?: string;
  // Configuración de Notificaciones
  emailNotificaciones?: string;
  telefonoNotificaciones?: string;
  frecuenciaReportes?: string;
  horaReportes?: string;
  emailHabilitado?: boolean;
  smsHabilitado?: boolean;
  pushHabilitado?: boolean;
  reportesAutomaticos?: boolean;
  // Configuración de Seguridad
  tiempoSesion?: number;
  intentosMaximos?: number;
  longitudMinima?: number;
  diasExpiracion?: number;
  autenticacionDosFactores?: boolean;
  registroActividad?: boolean;
  bloqueoIP?: boolean;
  cifradoDatos?: boolean;
  // Configuración de Rendimiento
  tiempoCache?: number;
  maximoRegistros?: number;
  tiempoBackup?: number;
  retencionLogs?: number;
  compresionDatos?: boolean;
  optimizacionAutomatica?: boolean;
  limpiezaAutomatica?: boolean;
  monitoreoRendimiento?: boolean;
}

export interface SystemConfigurationResponse {
  success: boolean;
  data: SystemConfigurationDto;
  message?: string;
  statusCode?: number;
}

@Injectable({
  providedIn: 'root'
})
export class SystemConfigurationService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.indicatorApiUrl}/SystemConfiguration`;

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Obtener configuración actual del sistema
   */
  getCurrent(): Observable<SystemConfigurationResponse> {
    return this.http.get<SystemConfigurationResponse>(this.baseUrl, {
      headers: this.getHeaders()
    });
  }

  /**
   * Guardar configuración completa del sistema
   */
  save(dto: CreateSystemConfigurationDto): Observable<SystemConfigurationResponse> {
    return this.http.post<SystemConfigurationResponse>(this.baseUrl, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Guardar solo configuración de la aplicación
   */
  saveApplication(dto: CreateSystemConfigurationDto): Observable<SystemConfigurationResponse> {
    return this.http.post<SystemConfigurationResponse>(`${this.baseUrl}/application`, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Guardar solo configuración de notificaciones
   */
  saveNotifications(dto: CreateSystemConfigurationDto): Observable<SystemConfigurationResponse> {
    return this.http.post<SystemConfigurationResponse>(`${this.baseUrl}/notifications`, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Guardar solo configuración de seguridad
   */
  saveSecurity(dto: CreateSystemConfigurationDto): Observable<SystemConfigurationResponse> {
    return this.http.post<SystemConfigurationResponse>(`${this.baseUrl}/security`, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Guardar solo configuración de rendimiento
   */
  savePerformance(dto: CreateSystemConfigurationDto): Observable<SystemConfigurationResponse> {
    return this.http.post<SystemConfigurationResponse>(`${this.baseUrl}/performance`, dto, {
      headers: this.getHeaders()
    });
  }

  /**
   * Restaurar configuración a valores por defecto
   */
  restoreDefaults(): Observable<SystemConfigurationResponse> {
    return this.http.post<SystemConfigurationResponse>(`${this.baseUrl}/restore`, {}, {
      headers: this.getHeaders()
    });
  }
}

