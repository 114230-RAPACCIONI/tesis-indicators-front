import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { map } from 'rxjs/operators';

export interface KpiDashboardDto {
  id: number;
  name: string;
  value: number;
  unit: string;
  target: number;
  percentage: number;
  icon: string;
  color: string;
  trend: string;
  areaName: string;
  period: string;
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
  id: number;
  name: string;
  value: number;
  target: number;
  status: string;
  priority: string;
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

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getKpis(areaId?: number, period?: string): Observable<KpiDashboardDto[]> {
    let url = `${this.baseUrl}/dashboard/kpis`;
    const params = new URLSearchParams();
    if (areaId) params.append('areaId', areaId.toString());
    if (period) params.append('period', period);
    if (params.toString()) url += '?' + params.toString();
    return this.http.get<KpiDashboardDto[]>(url, { headers: this.getHeaders() });
  }

  getDashboardData(): Observable<ApiResponse<KpiDashboardDto>> {
    return this.http.get<ApiResponse<KpiDashboardDto>>(`${this.baseUrl}/dashboard/data`, {
      headers: this.getHeaders()
    });
  }

  getKpisByArea(areaId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<IndicatorSummaryDto[]>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<IndicatorSummaryDto[]>>(`${this.baseUrl}/dashboard/area/${areaId}/kpis?fromDate=${fromStr}&toDate=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getIndicatorTrends(indicatorId: number, days: number = 30): Observable<ApiResponse<TrendDataDto[]>> {
    return this.http.get<ApiResponse<TrendDataDto[]>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/trends?days=${days}`, {
      headers: this.getHeaders()
    });
  }

  getActiveAlerts(): Observable<ApiResponse<AlertSummaryDto[]>> {
    return this.http.get<ApiResponse<AlertSummaryDto[]>>(`${this.baseUrl}/dashboard/alerts`, {
      headers: this.getHeaders()
    });
  }

  compareAreas(areaIds: number[], fromDate: Date, toDate: Date): Observable<ApiResponse<ComparisonDataDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.post<ApiResponse<ComparisonDataDto>>(`${this.baseUrl}/dashboard/compare-areas?fromDate=${fromStr}&toDate=${toStr}`, areaIds, {
      headers: this.getHeaders()
    });
  }

  getTargetVsActual(indicatorId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<TargetVsActualDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<TargetVsActualDto>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/target-vs-actual?fromDate=${fromStr}&toDate=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getEfficiencyByShift(areaId: number, date: Date): Observable<ApiResponse<ShiftEfficiencyDto[]>> {
    const dateStr = date.toISOString();
    return this.http.get<ApiResponse<ShiftEfficiencyDto[]>>(`${this.baseUrl}/dashboard/area/${areaId}/efficiency-by-shift?date=${dateStr}`, {
      headers: this.getHeaders()
    });
  }

  getCriticalIndicators(): Observable<ApiResponse<CriticalIndicatorDto[]>> {
    return this.http.get<ApiResponse<CriticalIndicatorDto[]>>(`${this.baseUrl}/dashboard/critical-indicators`, {
      headers: this.getHeaders()
    });
  }

  getPredictions(indicatorId: number, daysAhead: number = 7): Observable<ApiResponse<PredictionDataDto>> {
    return this.http.get<ApiResponse<PredictionDataDto>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/predictions?daysAhead=${daysAhead}`, {
      headers: this.getHeaders()
    });
  }

  getExecutiveSummary(fromDate: Date, toDate: Date): Observable<ApiResponse<ExecutiveSummaryDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<ExecutiveSummaryDto>>(`${this.baseUrl}/dashboard/executive-summary?fromDate=${fromStr}&toDate=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsCountByAreaAndDate(areaId: number, from: Date, to: Date): Observable<number> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<number>>(`${this.baseUrl}/indicatorrecord/area/${areaId}/count?from=${fromStr}&to=${toStr}`, {
      headers: this.getHeaders()
    }).pipe(
      map(res => res.data)
    );
  }
} 