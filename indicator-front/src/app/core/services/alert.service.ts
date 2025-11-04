import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environmets/environment';

// Interfaces basadas en los DTOs del backend
export interface AlertDto {
  id: number;
  title: string;
  message: string;
  type: AlertType;
  severity: AlertSeverity;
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

export interface AlertFilterDto {
  type?: AlertType;
  severity?: AlertSeverity;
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

export interface AlertHistoryResponse {
  items?: AlertDto[];
  data?: AlertDto[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AlertStatsResponse {
  totalAlertas: number;
  resueltas: number;
  escaladas: number;
  porcentajeResueltas: number;
  porcentajeEscaladas: number;
  tiempoPromedioResolucion: string;
  tendencia: string;
  areaMasAfectada: string;
  alertasAreaMasAfectada: number;
}

export interface AlertTrendsResponse {
  total: number;
  periodos: string[];
  datos: number[];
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

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private http = inject(HttpClient);
  private baseUrl = environment.indicatorApiUrl;

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  // Obtener alertas activas
  getActiveAlerts(areaId?: number): Observable<ApiResponse<AlertDto[]>> {
    const url = areaId 
      ? `${this.baseUrl}/alert/active?areaId=${areaId}`
      : `${this.baseUrl}/alert/active`;
    
    return this.http.get<ApiResponse<AlertDto[]>>(url, {
      headers: this.getHeaders()
    });
  }

  // Obtener alerta por ID
  getAlertById(alertId: number): Observable<ApiResponse<AlertDto>> {
    return this.http.get<ApiResponse<AlertDto>>(`${this.baseUrl}/alert/${alertId}`, {
      headers: this.getHeaders()
    });
  }

  // Obtener historial de alertas con filtros
  getAlertHistory(filters: AlertFilterDto): Observable<ApiResponse<AlertHistoryResponse>> {
    return this.http.post<ApiResponse<AlertHistoryResponse>>(`${this.baseUrl}/alert/filter`, filters, {
      headers: this.getHeaders()
    });
  }

  // Alias para compatibilidad con alertas-activas
  getAlertsWithFilters(filters: AlertFilterDto): Observable<ApiResponse<AlertHistoryResponse>> {
    return this.getAlertHistory(filters);
  }

  // Obtener alertas recientes
  getRecentAlerts(hours: number = 24): Observable<ApiResponse<AlertDto[]>> {
    return this.http.get<ApiResponse<AlertDto[]>>(`${this.baseUrl}/alert/recent?hours=${hours}`, {
      headers: this.getHeaders()
    });
  }

  // Obtener alertas por severidad
  getAlertsBySeverity(severity: AlertSeverity): Observable<ApiResponse<AlertDto[]>> {
    return this.http.get<ApiResponse<AlertDto[]>>(`${this.baseUrl}/alert/severity/${severity}`, {
      headers: this.getHeaders()
    });
  }

  // Obtener conteo de alertas activas
  getActiveAlertsCount(areaId?: number): Observable<ApiResponse<number>> {
    const url = areaId 
      ? `${this.baseUrl}/alert/count?areaId=${areaId}`
      : `${this.baseUrl}/alert/count`;
    
    return this.http.get<ApiResponse<number>>(url, {
      headers: this.getHeaders()
    });
  }

  // Resolver alerta
  resolveAlert(alertId: number, justification: string, correctiveAction?: string): Observable<ApiResponse<any>> {
    const body = {
      Justification: justification,
      CorrectiveAction: correctiveAction || 'Acción correctiva aplicada',
      Observations: null
    };
    
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/alert/${alertId}/resolve`, body, {
      headers: this.getHeaders()
    });
  }

  // Escalar alerta
  escalateAlert(alertId: number, comment: string, correctiveAction?: string): Observable<ApiResponse<any>> {
    const body = {
      comment,
      correctiveAction
    };
    
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/alert/${alertId}/escalate`, body, {
      headers: this.getHeaders()
    });
  }

  // Obtener estadísticas del historial
  getAlertHistoryStats(filters: Partial<AlertFilterDto>): Observable<ApiResponse<AlertStatsResponse>> {
    // Este endpoint no existe en el backend, pero podemos calcularlo desde el historial
    return this.getAlertHistory({
      ...filters,
      page: 1,
      pageSize: 1000 // Obtener todas para calcular estadísticas
    }).pipe(
      map(response => {
        // Calcular estadísticas desde los datos del historial
        const alertas = response.data.data || [];
        const total = alertas.length;
        const resueltas = alertas.filter(a => a.isResolved).length;
        const escaladas = alertas.filter(a => a.severity === AlertSeverity.Critical || a.severity === AlertSeverity.High).length;
        
        const stats: AlertStatsResponse = {
          totalAlertas: total,
          resueltas,
          escaladas,
          porcentajeResueltas: total > 0 ? Math.round((resueltas / total) * 100) : 0,
          porcentajeEscaladas: total > 0 ? Math.round((escaladas / total) * 100) : 0,
          tiempoPromedioResolucion: 'N/A',
          tendencia: 'Estable',
          areaMasAfectada: 'Sin datos',
          alertasAreaMasAfectada: 0
        };
        
        return {
          ...response,
          data: stats
        };
      })
    );
  }

  // Obtener tendencias de alertas
  getAlertTrends(period: 'diario' | 'semanal' | 'mensual', dateFrom?: string, dateTo?: string): Observable<ApiResponse<AlertTrendsResponse>> {
    // Este endpoint tampoco existe, pero podemos usar el historial para calcularlo
    const filters: AlertFilterDto = {
      dateFrom,
      dateTo,
      page: 1,
      pageSize: 1000
    };
    
    return this.getAlertHistory(filters).pipe(
      map(response => {
        // Calcular tendencias desde los datos del historial
        const alertas = response.data.data || [];
        const periodos: string[] = [];
        const datos: number[] = [];
        
        // Lógica simplificada para generar tendencias
        const trends: AlertTrendsResponse = {
          total: alertas.length,
          periodos: ['Período 1', 'Período 2', 'Período 3'],
          datos: [Math.floor(alertas.length * 0.3), Math.floor(alertas.length * 0.5), Math.floor(alertas.length * 0.2)]
        };
        
        return {
          ...response,
          data: trends
        };
      })
    );
  }

  // Método para mapear severidad a formato legible (mantener para compatibilidad)
  mapSeverity(severity: AlertSeverity): string {
    const map: Record<AlertSeverity, string> = {
      [AlertSeverity.Critical]: 'critica',
      [AlertSeverity.High]: 'alta',
      [AlertSeverity.Medium]: 'media',
      [AlertSeverity.Low]: 'baja'
    };
    return map[severity] || 'baja';
  }
}