import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface TrendAnalysisRequest {
  indicatorId: number;
  period: string;
  areaId?: number;
  analysisType: string;
}

export interface TrendData {
  date: string;
  value: number;
  predicted?: number;
  confidence?: number;
}

export interface TrendAnalysis {
  indicator: string;
  period: string;
  area?: string;
  trend: 'ascendente' | 'descendente' | 'estable';
  strength: 'fuerte' | 'moderada' | 'debil';
  slope: number;
  rSquared: number;
  data: TrendData[];
  seasonality?: {
    pattern: string;
    strength: string;
    period: string;
  };
  inflectionPoints: Array<{
    date: string;
    value: number;
    description: string;
  }>;
  predictions: Array<{
    date: string;
    value: number;
    confidence: number;
  }>;
  recommendations: Array<{
    priority: 'alta' | 'media' | 'baja';
    description: string;
    actions: string[];
  }>;
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class TrendsService {
  private baseUrl = environment.indicatorApiUrl;
  private http = inject(HttpClient);

  /**
   * Analiza tendencias temporales de un indicador
   */
  analyzeTrends(request: TrendAnalysisRequest): Observable<ApiResponse<TrendAnalysis>> {
    const url = `${this.baseUrl}/dashboard/trends/analyze`;
    return this.http.post<ApiResponse<TrendAnalysis>>(url, request);
  }

  /**
   * Obtiene datos históricos de un indicador
   */
  getHistoricalData(indicatorId: number, period: string, areaId?: number): Observable<ApiResponse<TrendData[]>> {
    let url = `${this.baseUrl}/dashboard/trends/historical/${indicatorId}`;
    const params = new URLSearchParams();
    params.append('period', period);
    if (areaId) params.append('areaId', areaId.toString());
    if (params.toString()) url += '?' + params.toString();
    
    return this.http.get<ApiResponse<TrendData[]>>(url);
  }

  /**
   * Genera predicciones para un indicador
   */
  generatePredictions(indicatorId: number, daysAhead: number, areaId?: number): Observable<ApiResponse<Array<{date: string, value: number, confidence: number}>>> {
    let url = `${this.baseUrl}/dashboard/trends/predictions/${indicatorId}`;
    const params = new URLSearchParams();
    params.append('daysAhead', daysAhead.toString());
    if (areaId) params.append('areaId', areaId.toString());
    if (params.toString()) url += '?' + params.toString();
    
    return this.http.get<ApiResponse<Array<{date: string, value: number, confidence: number}>>>(url);
  }

  /**
   * Detecta estacionalidad en los datos
   */
  detectSeasonality(indicatorId: number, period: string, areaId?: number): Observable<ApiResponse<{
    pattern: string;
    strength: string;
    period: string;
    confidence: number;
  }>> {
    let url = `${this.baseUrl}/dashboard/trends/seasonality/${indicatorId}`;
    const params = new URLSearchParams();
    params.append('period', period);
    if (areaId) params.append('areaId', areaId.toString());
    if (params.toString()) url += '?' + params.toString();
    
    return this.http.get<ApiResponse<{
      pattern: string;
      strength: string;
      period: string;
      confidence: number;
    }>>(url);
  }
}
