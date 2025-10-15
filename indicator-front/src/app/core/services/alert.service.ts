import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface Alert {
  id: number;
  title: string;
  message: string;
  type: string;
  severity: string;
  indicatorId: number;
  indicatorName?: string;
  userId?: number;
  userName?: string;
  areaId?: number;
  areaName?: string;
  alertDate: string;
  resolvedDate?: string;
  isResolved: boolean;
  justification?: string;
  correctiveAction?: string;
  currentValue?: number;
  targetValue?: number;
  deviation?: number;
  deviationPercentage?: number;
  additionalData?: string;
  createdDate: string;
  lastUpdatedAt?: string;
}

export interface AlertFilter {
  type?: string;
  severity?: string;
  isResolved?: boolean;
  areaId?: number;
  indicatorId?: number;
  userId?: number;
  dateFrom?: string;
  dateTo?: string;
  searchText?: string;
  orderBy?: string;
  orderAscending?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private readonly http = inject(HttpClient);
  private apiUrl = `${environment.indicatorApiUrl}/alert`;

  /**
   * Obtener alertas activas con filtro opcional por área
   */
  getActiveAlerts(areaId?: number): Observable<ApiResponse<Alert[]>> {
    let params = new HttpParams();
    if (areaId) {
      params = params.set('areaId', areaId.toString());
    }
    return this.http.get<ApiResponse<Alert[]>>(`${this.apiUrl}/active`, { params });
  }

  /**
   * Consultar alertas con filtros avanzados y paginación
   */
  getAlertsWithFilters(filters: AlertFilter): Observable<ApiResponse<PaginatedResult<Alert>>> {
    return this.http.post<ApiResponse<PaginatedResult<Alert>>>(`${this.apiUrl}/filter`, filters);
  }

  /**
   * Obtener alerta por ID
   */
  getAlertById(id: number): Observable<ApiResponse<Alert>> {
    return this.http.get<ApiResponse<Alert>>(`${this.apiUrl}/${id}`);
  }

  /**
   * Resolver alerta con justificación y acción correctiva
   */
  resolveAlert(alertId: number, justification: string, correctiveAction: string, observations?: string): Observable<ApiResponse<Alert>> {
    return this.http.post<ApiResponse<Alert>>(`${this.apiUrl}/${alertId}/resolve`, {
      justification,
      correctiveAction,
      observations
    });
  }

  /**
   * Obtener historial de alertas por indicador
   */
  getAlertHistory(indicatorId: number, from?: string, to?: string): Observable<ApiResponse<Alert[]>> {
    let params = new HttpParams();
    if (from) {
      params = params.set('from', from);
    }
    if (to) {
      params = params.set('to', to);
    }
    return this.http.get<ApiResponse<Alert[]>>(`${this.apiUrl}/indicator/${indicatorId}/history`, { params });
  }

  /**
   * Obtener alertas por severidad
   */
  getAlertsBySeverity(severity: string): Observable<ApiResponse<Alert[]>> {
    return this.http.get<ApiResponse<Alert[]>>(`${this.apiUrl}/severity/${severity}`);
  }

  /**
   * Obtener alertas recientes
   */
  getRecentAlerts(hours: number = 24): Observable<ApiResponse<Alert[]>> {
    return this.http.get<ApiResponse<Alert[]>>(`${this.apiUrl}/recent?hours=${hours}`);
  }

  /**
   * Obtener conteo de alertas activas
   */
  getActiveAlertsCount(areaId?: number): Observable<ApiResponse<number>> {
    let params = new HttpParams();
    if (areaId) {
      params = params.set('areaId', areaId.toString());
    }
    return this.http.get<ApiResponse<number>>(`${this.apiUrl}/count`, { params });
  }

  /**
   * Crear alerta manualmente (solo admin)
   */
  createAlert(alert: {
    title: string;
    message: string;
    type: string;
    severity: string;
    indicatorId: number;
    userId?: number;
    areaId?: number;
    currentValue?: number;
    targetValue?: number;
  }): Observable<ApiResponse<Alert>> {
    return this.http.post<ApiResponse<Alert>>(this.apiUrl, alert);
  }

  /**
   * Procesar alertas no resueltas (solo admin)
   */
  processUnresolvedAlerts(): Observable<any> {
    return this.http.post(`${this.apiUrl}/process-unresolved`, {});
  }

  /**
   * Mapear severidad de backend a formato del componente
   */
  mapSeverity(severity: string): 'critica' | 'alta' | 'media' | 'baja' {
    const severityMap: { [key: string]: 'critica' | 'alta' | 'media' | 'baja' } = {
      'Critical': 'critica',
      'High': 'alta',
      'Medium': 'media',
      'Low': 'baja'
    };
    return severityMap[severity] || 'media';
  }

  /**
   * Mapear tipo de alerta de backend a español
   */
  mapType(type: string): string {
    const typeMap: { [key: string]: string } = {
      'OutOfRange': 'Fuera de Rango',
      'NotRecorded': 'No Registrado',
      'NegativeTrend': 'Tendencia Negativa',
      'TargetNotMet': 'Meta No Alcanzada',
      'AnomalyDetected': 'Anomalía Detectada'
    };
    return typeMap[type] || type;
  }
}

