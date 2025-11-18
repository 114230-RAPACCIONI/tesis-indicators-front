import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { map } from 'rxjs/operators';

export interface KpiDashboardDto {
  id: number;
  name: string;
  value: number;
  unit: string;
  goal: number;
  percentage: number;
  icon: string;
  color: string;
  trend: number | string;
  areaName: string;
  period: string;
  areaId: number;
}

export interface IndicatorSummaryDto {
  id: number;
  name: string;
  currentValue: number;
  targetValue: number;
  percentage: number;
  unit: string;
  trend: string;
}

export interface TrendDataDto {
  date: string;
  value: number;
  target: number;
}

export interface AlertSummaryDto {
  id: number;
  indicatorName: string;
  message: string;
  severity: string;
  date: string;
}

export interface ComparisonDataDto {
  areas: string[];
  indicators: string[];
  data: number[][];
}

export interface TargetVsActualDto {
  indicatorId: number;
  indicatorName: string;
  target: number;
  actual: number;
  percentage: number;
  unit: string;
}

export interface ShiftEfficiencyDto {
  shift: string;
  efficiency: number;
  target: number;
  percentage: number;
}

export interface CriticalIndicatorDto {
  indicatorId: number;
  indicatorName: string;
  areaName: string;
  currentValue: number;
  targetValue: number;
  minLimit: number;
  maxLimit: number;
  status: string;
  trend: string;
  lastUpdated: string;
  alertLevel: string;
  unit?: string;
}

export interface PredictionDataDto {
  indicatorId: number;
  indicatorName: string;
  predictions: PredictionPointDto[];
  confidence: number;
}

export interface PredictionPointDto {
  date: string;
  value: number;
  confidence: number;
}

export interface ExecutiveSummaryDto {
  totalIndicators: number;
  criticalIndicators: number;
  overallPerformance: number;
  topPerformers: string[];
  areasOfConcern: string[];
  recommendations: string[];
}

// =================== INTERFACES PARA KPIs DE MATERNIDAD ===================

export interface MaternalKpisDto {
  cesareanRate: number;
  mortalityRatePer100k: number;
  whoCompliant: boolean;
  whoStatus: string;
  riskLevel: string;
  recommendations: string[];
}

export interface AdvancedStatsDto {
  mean: number;
  standardDeviation: number;
  min: number;
  max: number;
  count: number;
  movingAverage: number[];
  variabilityLevel: string;
}

export interface AdvancedStatsRequest {
  values: number[];
  windowSize: number;
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}



  getKpis(areaId?: number, period?: string): Observable<KpiDashboardDto[]> {
    let url = `${this.baseUrl}/dashboard/kpis`;
    const params = new URLSearchParams();
    if (areaId) params.append('areaId', areaId.toString());
    if (period) params.append('period', period);
    if (params.toString()) url += '?' + params.toString();
    
    // Usar HttpClient directamente para que pase por el interceptor
    return this.http.get<KpiDashboardDto[]>(url).pipe(
      map(response => Array.isArray(response) ? response : response)
    );
  }

  getDashboardData(): Observable<ApiResponse<KpiDashboardDto>> {
    return this.http.get<ApiResponse<KpiDashboardDto>>(`${this.baseUrl}/dashboard/data`);
  }

  getKpisByArea(areaId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<IndicatorSummaryDto[]>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<IndicatorSummaryDto[]>>(`${this.baseUrl}/dashboard/area/${areaId}/kpis?fromDate=${fromStr}&toDate=${toStr}`);
  }

  getIndicatorTrends(indicatorId: number, days: number = 30): Observable<ApiResponse<TrendDataDto[]>> {
    return this.http.get<ApiResponse<TrendDataDto[]>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/trends?days=${days}`);
  }

  getActiveAlerts(): Observable<ApiResponse<AlertSummaryDto[]>> {
    return this.http.get<ApiResponse<AlertSummaryDto[]>>(`${this.baseUrl}/dashboard/alerts`);
  }

  compareAreas(areaIds: number[], fromDate: Date, toDate: Date): Observable<ApiResponse<ComparisonDataDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.post<ApiResponse<ComparisonDataDto>>(`${this.baseUrl}/dashboard/compare-areas?fromDate=${fromStr}&toDate=${toStr}`, areaIds);
  }

  getTargetVsActual(indicatorId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<TargetVsActualDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<TargetVsActualDto>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/target-vs-actual?fromDate=${fromStr}&toDate=${toStr}`);
  }

  getEfficiencyByShift(areaId: number, date: Date): Observable<ApiResponse<ShiftEfficiencyDto[]>> {
    const dateStr = date.toISOString();
    return this.http.get<ApiResponse<ShiftEfficiencyDto[]>>(`${this.baseUrl}/dashboard/area/${areaId}/efficiency-by-shift?date=${dateStr}`);
  }

  getCriticalIndicators(): Observable<ApiResponse<CriticalIndicatorDto[]>> {
    return this.http.get<ApiResponse<CriticalIndicatorDto[]>>(`${this.baseUrl}/dashboard/critical-indicators`);
  }

  getPredictions(indicatorId: number, daysAhead: number = 7): Observable<ApiResponse<PredictionDataDto>> {
    return this.http.get<ApiResponse<PredictionDataDto>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/predictions?daysAhead=${daysAhead}`);
  }

  getExecutiveSummary(fromDate: Date, toDate: Date): Observable<ApiResponse<ExecutiveSummaryDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    const url = `${this.baseUrl}/dashboard/executive-summary?fromDate=${fromStr}&toDate=${toStr}`;
    
    // Usar HttpClient directamente para que pase por el interceptor
    return this.http.get<ApiResponse<ExecutiveSummaryDto>>(url);
  }

  getRecordsCountByAreaAndDate(areaId: number, from: Date, to: Date): Observable<number> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<number>>(`${this.baseUrl}/indicatorrecord/area/${areaId}/count?from=${fromStr}&to=${toStr}`).pipe(
      map(res => res.data)
    );
  }

  // =================== MÉTODOS PARA KPIs DE MATERNIDAD ===================

  /**
   * Obtiene KPIs específicos de maternidad
   */
  getMaternalKpis(cesareans: number, totalDeliveries: number, maternalDeaths: number, totalBirths: number): Observable<ApiResponse<MaternalKpisDto>> {
    const params = new URLSearchParams();
    params.append('cesareans', cesareans.toString());
    params.append('totalDeliveries', totalDeliveries.toString());
    params.append('maternalDeaths', maternalDeaths.toString());
    params.append('totalBirths', totalBirths.toString());
    
    const url = `${this.baseUrl}/dashboard/maternal-kpis?${params.toString()}`;
    return this.http.get<ApiResponse<MaternalKpisDto>>(url);
  }

  /**
   * Calcula estadísticas avanzadas para un conjunto de valores
   */
  getAdvancedStats(request: AdvancedStatsRequest): Observable<ApiResponse<AdvancedStatsDto>> {
    return this.http.post<ApiResponse<AdvancedStatsDto>>(`${this.baseUrl}/dashboard/advanced-stats`, request);
  }

  /**
   * Obtiene datos para el gráfico de rendimiento por área
   */
  getPerformanceChartData(period?: string): Observable<ApiResponse<PerformanceChartDataDto>> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    const url = `${this.baseUrl}/dashboard/performance-chart-data${params.toString() ? '?' + params.toString() : ''}`;
    return this.http.get<ApiResponse<PerformanceChartDataDto>>(url);
  }

  /**
   * Obtiene datos para el gráfico de alertas
   */
  getAlertsChartData(): Observable<ApiResponse<AlertsChartDataDto>> {
    return this.http.get<ApiResponse<AlertsChartDataDto>>(`${this.baseUrl}/dashboard/alerts-chart-data`);
  }

  /**
   * Obtiene datos de eficiencia por turno
   */
  getShiftEfficiencyData(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/dashboard/shift-efficiency`);
  }

  /**
   * Obtiene datos de comparativa mensual
   */
  getMonthlyComparisonData(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/dashboard/monthly-comparison`);
  }

  /**
   * Obtiene ranking de áreas
   */
  getAreaRanking(period?: string): Observable<ApiResponse<AreaRankingDto[]>> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    const url = `${this.baseUrl}/dashboard/area-ranking${params.toString() ? '?' + params.toString() : ''}`;
    return this.http.get<ApiResponse<AreaRankingDto[]>>(url);
  }

  /**
   * Obtiene datos para gráfico de tendencias
   */
  getTrendChartData(areaId?: number, period?: string): Observable<ApiResponse<TrendChartDataDto>> {
    const params = new URLSearchParams();
    if (areaId) params.append('areaId', areaId.toString());
    if (period) params.append('period', period);
    const url = `${this.baseUrl}/dashboard/trend-chart-data${params.toString() ? '?' + params.toString() : ''}`;
    return this.http.get<ApiResponse<TrendChartDataDto>>(url);
  }

  /**
   * Obtiene actividad reciente de registros de indicadores
   */
  getRecentActivity(limit: number = 10): Observable<ApiResponse<RecentActivityDto[]>> {
    return this.http.get<ApiResponse<RecentActivityDto[]>>(`${this.baseUrl}/dashboard/recent-activity?limit=${limit}`);
  }
}

// Interface para actividad reciente
export interface RecentActivityDto {
  id: number;
  indicatorId: number;
  indicatorName: string;
  areaName: string;
  value: number;
  unit: string;
  recordDate: string;
  userName: string;
  userId: number;
}

// Interfaces adicionales para los datos de gráficos
export interface PerformanceChartDataDto {
  labels: string[];
  data: number[];
  targetData: number[];
  backgroundColors: string[];
}

export interface AlertsChartDataDto {
  labels: string[];
  data: number[];
  backgroundColors: string[];
}

export interface AreaRankingDto {
  areaId: number;
  areaName: string;
  score: number;
  change: number;
  totalIndicators: number;
  activeAlerts: number;
  performance: string;
  color: string;
}

export interface TrendChartDataDto {
  labels: string[];
  datasets: TrendDatasetDto[];
}

export interface TrendDatasetDto {
  label: string;
  data: number[];
  borderColor: string;
  backgroundColor: string;
  fill: boolean;
} 