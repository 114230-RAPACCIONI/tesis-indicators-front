import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { ApiResponse } from '../models/area.model';

export interface NotificationTemplateDto {
  id: number;
  name: string;
  type: NotificationTemplateType;
  channel: NotificationChannel;
  subject?: string;
  content: string;
  variables?: string;
  isActive: boolean;
  isSystemTemplate: boolean;
  description?: string;
  createdByUserId?: number;
  createdDate: string;
  lastUpdatedAt: string;
}

export interface CreateNotificationTemplateDto {
  name: string;
  type: NotificationTemplateType;
  channel: NotificationChannel;
  subject?: string;
  content: string;
  variables?: string;
  isActive?: boolean;
  isSystemTemplate?: boolean;
  description?: string;
}

export interface UpdateNotificationTemplateDto {
  name: string;
  type: NotificationTemplateType;
  channel: NotificationChannel;
  subject?: string;
  content: string;
  variables?: string;
  isActive: boolean;
  isSystemTemplate?: boolean;
  description?: string;
}

export enum NotificationTemplateType {
  ThresholdAlert = 0,
  DeviationAlert = 1,
  TrendAlert = 2,
  GeneralNotification = 3,
  ActionConfirmation = 4,
  Reminder = 5,
  Welcome = 6,
  PasswordReset = 7
}

export enum NotificationChannel {
  Email = 0,
  SMS = 1,
  Push = 2,
  InApp = 3,
  Webhook = 4
}

export interface ProcessTemplateRequest {
  variables: { [key: string]: any };
}

export interface ProcessTemplateResponse {
  processedContent: string;
  processedSubject?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationTemplateService {
  private readonly apiUrl = `${environment.apiUrl}/api/NotificationTemplate`;

  constructor(private http: HttpClient) { }

  /**
   * Obtener todas las plantillas de notificaciones
   */
  getAll(): Observable<ApiResponse<NotificationTemplateDto[]>> {
    return this.http.get<ApiResponse<NotificationTemplateDto[]>>(`${this.apiUrl}`);
  }

  /**
   * Obtener plantilla por ID
   */
  getById(id: number): Observable<ApiResponse<NotificationTemplateDto>> {
    return this.http.get<ApiResponse<NotificationTemplateDto>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Obtener plantillas por tipo
   */
  getByType(type: NotificationTemplateType): Observable<ApiResponse<NotificationTemplateDto[]>> {
    return this.http.get<ApiResponse<NotificationTemplateDto[]>>(`${this.apiUrl}/by-type/${type}`);
  }

  /**
   * Obtener plantillas por canal
   */
  getByChannel(channel: NotificationChannel): Observable<ApiResponse<NotificationTemplateDto[]>> {
    return this.http.get<ApiResponse<NotificationTemplateDto[]>>(`${this.apiUrl}/by-channel/${channel}`);
  }

  /**
   * Obtener plantillas activas
   */
  getActive(): Observable<ApiResponse<NotificationTemplateDto[]>> {
    return this.http.get<ApiResponse<NotificationTemplateDto[]>>(`${this.apiUrl}/active`);
  }

  /**
   * Crear nueva plantilla
   */
  create(dto: CreateNotificationTemplateDto): Observable<ApiResponse<NotificationTemplateDto>> {
    return this.http.post<ApiResponse<NotificationTemplateDto>>(`${this.apiUrl}`, dto);
  }

  /**
   * Actualizar plantilla existente
   */
  update(id: number, dto: UpdateNotificationTemplateDto): Observable<ApiResponse<NotificationTemplateDto>> {
    return this.http.put<ApiResponse<NotificationTemplateDto>>(`${this.apiUrl}/${id}`, dto);
  }

  /**
   * Eliminar plantilla
   */
  delete(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Duplicar plantilla
   */
  duplicate(id: number): Observable<ApiResponse<NotificationTemplateDto>> {
    return this.http.post<ApiResponse<NotificationTemplateDto>>(`${this.apiUrl}/${id}/duplicate`, {});
  }

  /**
   * Procesar plantilla con variables
   */
  processTemplate(id: number, variables: { [key: string]: any }): Observable<ApiResponse<ProcessTemplateResponse>> {
    return this.http.post<ApiResponse<ProcessTemplateResponse>>(`${this.apiUrl}/${id}/process`, { variables });
  }

  /**
   * Obtener plantillas por tipo y canal
   */
  getByTypeAndChannel(type: NotificationTemplateType, channel: NotificationChannel): Observable<ApiResponse<NotificationTemplateDto[]>> {
    return this.http.get<ApiResponse<NotificationTemplateDto[]>>(`${this.apiUrl}/filter?type=${type}&channel=${channel}`);
  }
}
