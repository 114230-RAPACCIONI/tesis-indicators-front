import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface AreaRankingDto {
  areaId: number;
  areaName: string;
  score: number;
  change: number;
  totalIndicators: number;
  activeAlerts: number;
}

export interface SummaryMetricsDto {
  totalIndicators: number;
  activeAlerts: number;
  averagePerformance: number;
  areasMonitored: number;
}

export interface TrendChartDataDto {
  labels: string[];
  datasets: any[];
}

export interface PerformanceChartDataDto {
  labels: string[];
  datasets: any[];
}

export interface AlertsChartDataDto {
  labels: string[];
  datasets: any[];
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  statusCode: string;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardApiService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getSummaryMetrics(): Observable<ApiResponse<SummaryMetricsDto>> {
    return this.http.get<ApiResponse<SummaryMetricsDto>>(`${this.baseUrl}/dashboard/summary-metrics`, {
      headers: this.getHeaders()
    });
  }

  getAreaRanking(): Observable<ApiResponse<AreaRankingDto[]>> {
    return this.http.get<ApiResponse<AreaRankingDto[]>>(`${this.baseUrl}/dashboard/area-ranking`, {
      headers: this.getHeaders()
    });
  }

  getTrendChartData(): Observable<ApiResponse<TrendChartDataDto>> {
    return this.http.get<ApiResponse<TrendChartDataDto>>(`${this.baseUrl}/dashboard/trend-chart-data`, {
      headers: this.getHeaders()
    });
  }

  getPerformanceChartData(): Observable<ApiResponse<PerformanceChartDataDto>> {
    return this.http.get<ApiResponse<PerformanceChartDataDto>>(`${this.baseUrl}/dashboard/performance-chart-data`, {
      headers: this.getHeaders()
    });
  }

  getAlertsChartData(): Observable<ApiResponse<AlertsChartDataDto>> {
    return this.http.get<ApiResponse<AlertsChartDataDto>>(`${this.baseUrl}/dashboard/alerts-chart-data`, {
      headers: this.getHeaders()
    });
  }

  getShiftEfficiencyData(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/dashboard/shift-efficiency-data`, {
      headers: this.getHeaders()
    });
  }

  getMonthlyComparisonData(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/dashboard/monthly-comparison-data`, {
      headers: this.getHeaders()
    });
  }
}
