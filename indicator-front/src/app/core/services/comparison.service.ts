import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface AreaComparisonRequest {
  indicatorId: number;
  period: string;
  comparisonType: string;
  areaIds: number[];
}

export interface AreaRanking {
  areaId: number;
  areaName: string;
  value: number;
  deviation: number;
  status: 'excellent' | 'good' | 'average' | 'needs_improvement';
  trend: 'up' | 'down' | 'stable';
  target?: number;
  performance: number; // Porcentaje de cumplimiento
}

export interface PerformanceGap {
  title: string;
  value: number;
  type: 'positive' | 'negative';
  description: string;
  area1: string;
  area2: string;
  impact: 'high' | 'medium' | 'low';
}

export interface AreaRecommendation {
  areaId: number;
  areaName: string;
  priority: 'high' | 'medium' | 'low';
  description: string;
  actions: string[];
  expectedImprovement: number;
  timeframe: string;
}

export interface AreaComparison {
  indicator: string;
  period: string;
  unit: string;
  bestArea: { name: string; value: number; areaId: number };
  opportunityArea: { name: string; value: number; areaId: number };
  variability: number;
  variabilityDescription: string;
  ranking: AreaRanking[];
  gaps: PerformanceGap[];
  recommendations: AreaRecommendation[];
  summary: {
    totalAreas: number;
    aboveTarget: number;
    belowTarget: number;
    averagePerformance: number;
    bestPerformance: number;
    worstPerformance: number;
  };
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ComparisonService {
  private baseUrl = environment.indicatorApiUrl;
  private http = inject(HttpClient);

  /**
   * Compara áreas para un indicador específico
   */
  compareAreas(request: AreaComparisonRequest): Observable<ApiResponse<AreaComparison>> {
    const url = `${this.baseUrl}/dashboard/comparison/areas`;
    return this.http.post<ApiResponse<AreaComparison>>(url, request);
  }

  /**
   * Obtiene ranking de áreas para un indicador
   */
  getAreaRanking(indicatorId: number, period: string): Observable<ApiResponse<AreaRanking[]>> {
    let url = `${this.baseUrl}/dashboard/comparison/ranking/${indicatorId}`;
    const params = new URLSearchParams();
    params.append('period', period);
    if (params.toString()) url += '?' + params.toString();
    
    return this.http.get<ApiResponse<AreaRanking[]>>(url);
  }

  /**
   * Identifica brechas de rendimiento entre áreas
   */
  identifyGaps(indicatorId: number, areaIds: number[], period: string): Observable<ApiResponse<PerformanceGap[]>> {
    const url = `${this.baseUrl}/dashboard/comparison/gaps`;
    const request = {
      indicatorId,
      areaIds,
      period
    };
    return this.http.post<ApiResponse<PerformanceGap[]>>(url, request);
  }

  /**
   * Genera recomendaciones para mejorar rendimiento
   */
  generateRecommendations(indicatorId: number, areaIds: number[], period: string): Observable<ApiResponse<AreaRecommendation[]>> {
    const url = `${this.baseUrl}/dashboard/comparison/recommendations`;
    const request = {
      indicatorId,
      areaIds,
      period
    };
    return this.http.post<ApiResponse<AreaRecommendation[]>>(url, request);
  }

  /**
   * Obtiene resumen comparativo de múltiples indicadores
   */
  getMultiIndicatorComparison(areaIds: number[], period: string): Observable<ApiResponse<{
    areas: Array<{
      areaId: number;
      areaName: string;
      indicators: Array<{
        indicatorId: number;
        indicatorName: string;
        value: number;
        target: number;
        performance: number;
        status: string;
      }>;
      overallScore: number;
    }>;
    summary: {
      bestPerformingArea: string;
      worstPerformingArea: string;
      averageScore: number;
      totalIndicators: number;
    };
  }>> {
    const url = `${this.baseUrl}/dashboard/comparison/multi-indicator`;
    const request = {
      areaIds,
      period
    };
    return this.http.post<ApiResponse<{
      areas: Array<{
        areaId: number;
        areaName: string;
        indicators: Array<{
          indicatorId: number;
          indicatorName: string;
          value: number;
          target: number;
          performance: number;
          status: string;
        }>;
        overallScore: number;
      }>;
      summary: {
        bestPerformingArea: string;
        worstPerformingArea: string;
        averageScore: number;
        totalIndicators: number;
      };
    }>>(url, request);
  }
}
