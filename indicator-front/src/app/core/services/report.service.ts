import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface IndicatorSummaryDto {
  indicatorId: number;
  indicatorName: string;
  recordCount: number;
  minValue: number;
  maxValue: number;
  averageValue: number;
}

export interface AreaSummaryDto {
  areaId: number;
  areaName: string;
  totalIndicators: number;
  activeIndicators: number;
  averagePerformance: number;
  indicators: IndicatorSummaryDto[];
}

export interface ReportFilters {
  areaId?: number;
  fromDate: Date | string;
  toDate: Date | string;
  includeInactive?: boolean;
}

export interface ReportCriticalIndicatorDto {
  indicatorId: number;
  indicatorName: string;
  unit: string;
  currentValue: number;
  targetValue: number;
  minLimit: number;
  maxLimit: number;
  deviationPercentage: number;
  status: string;
  severity: string;
  lastRecordDate: string;
  recordCount: number;
  trend: string;
}

export interface OverallPerformanceDto {
  totalIndicators: number;
  activeIndicators: number;
  indicatorsOnTarget: number;
  indicatorsAboveTarget: number;
  indicatorsBelowTarget: number;
  overallTargetAchievement: number;
  averageEfficiency: number;
  performanceStatus: string;
  totalRecords: number;
  lastUpdateDate?: string;
}

export interface AreaInfoDto {
  id: number;
  name: string;
  description?: string;
}

export interface PeriodDto {
  from: string;
  to: string;
  days: number;
}

export interface StructuredAreaReportDto {
  areaInfo: AreaInfoDto;
  period: PeriodDto;
  indicatorSummaries: IndicatorSummaryDto[];
  criticalIndicators: ReportCriticalIndicatorDto[];
  overallPerformance: OverallPerformanceDto;
  recommendations: string[];
  generatedAt: string;
}

export interface CriticalIndicatorsSummaryDto {
  totalCritical: number;
  criticalSeverity: number;
  highSeverity: number;
  mediumSeverity: number;
  lowSeverity: number;
  aboveLimit: number;
  belowLimit: number;
  message: string;
}

export interface CriticalIndicatorsReportDto {
  reportDate: string;
  period: PeriodDto;
  areaId?: number;
  areaName?: string;
  threshold?: number;
  criticalIndicators: ReportCriticalIndicatorDto[];
  summary: CriticalIndicatorsSummaryDto;
}

export interface OverallHospitalMetricsDto {
  totalAreas: number;
  totalIndicators: number;
  activeIndicators: number;
  totalRecords: number;
  averageEfficiency: number;
  overallTargetAchievement: number;
  indicatorsOnTarget: number;
  indicatorsAboveTarget: number;
  indicatorsBelowTarget: number;
  criticalIndicatorsCount: number;
  performanceStatus: string;
}

export interface AreaPerformanceSummaryDto {
  areaId: number;
  areaName: string;
  totalIndicators: number;
  indicatorsOnTarget: number;
  averageEfficiency: number;
  targetAchievement: number;
  totalRecords: number;
  performanceStatus: string;
  criticalIndicatorsCount: number;
}

export interface MonthlyComparisonDto {
  previousMonth: number;
  previousYear: number;
  previousMonthName: string;
  efficiencyChange: number;
  targetAchievementChange: number;
  recordsChange: number;
  indicatorsOnTargetChange: number;
  criticalIndicatorsChange: number;
  trend: string;
}

export interface MonthlyTrendPointDto {
  year: number;
  month: number;
  monthName: string;
  averageEfficiency: number;
  targetAchievement: number;
  totalRecords: number;
}

export interface TrendAnalysisDto {
  monthlyTrends: MonthlyTrendPointDto[];
  overallTrend: string;
  trendSlope: number;
  trendInsights: string[];
}

export interface ExecutiveMonthlyReportDto {
  reportDate: string;
  year: number;
  month: number;
  monthName: string;
  overallMetrics: OverallHospitalMetricsDto;
  areaSummaries: AreaPerformanceSummaryDto[];
  topCriticalIndicators: ReportCriticalIndicatorDto[];
  comparisonWithPreviousMonth: MonthlyComparisonDto;
  trendAnalysis: TrendAnalysisDto;
  strategicRecommendations: string[];
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  statusCode: number;
}

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getIndicatorSummariesByArea(areaId: number, fromDate: Date | string, toDate: Date | string): Observable<ApiResponse<IndicatorSummaryDto[]>> {
    // Asegurar que las fechas sean válidas
    if (!fromDate || !toDate) {
      throw new Error('Las fechas son requeridas');
    }

    // Convertir a string en formato ISO sin timezone
    const formatDate = (date: Date | string) => {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        throw new Error('Fecha inválida');
      }
      return dateObj.toISOString().split('T')[0];
    };

    const params = {
      from: formatDate(fromDate),
      to: formatDate(toDate)
    };
    
    return this.http.get<ApiResponse<IndicatorSummaryDto[]>>(
      `${this.baseUrl}/report/area/${areaId}/summary`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  getAreaSummary(areaId: number, fromDate: Date | string, toDate: Date | string): Observable<ApiResponse<AreaSummaryDto>> {
    // Asegurar que las fechas sean válidas
    if (!fromDate || !toDate) {
      throw new Error('Las fechas son requeridas');
    }

    // Convertir a string en formato ISO sin timezone
    const formatDate = (date: Date | string) => {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        throw new Error('Fecha inválida');
      }
      return dateObj.toISOString().split('T')[0];
    };

    const params = {
      from: formatDate(fromDate),
      to: formatDate(toDate)
    };
    
    return this.http.get<ApiResponse<AreaSummaryDto>>(
      `${this.baseUrl}/report/area/${areaId}/summary`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  getStructuredAreaReport(areaId: number, fromDate: Date | string, toDate: Date | string): Observable<ApiResponse<StructuredAreaReportDto>> {
    // Asegurar que las fechas sean válidas
    if (!fromDate || !toDate) {
      throw new Error('Las fechas son requeridas');
    }

    // Convertir a string en formato ISO sin timezone
    const formatDate = (date: Date | string) => {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        throw new Error('Fecha inválida');
      }
      return dateObj.toISOString().split('T')[0];
    };

    const params = {
      from: formatDate(fromDate),
      to: formatDate(toDate)
    };
    
    return this.http.get<ApiResponse<StructuredAreaReportDto>>(
      `${this.baseUrl}/report/area/${areaId}/structured-summary`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  getCriticalIndicatorsReport(areaId: number | null, fromDate: Date | string, toDate: Date | string, threshold?: number): Observable<ApiResponse<CriticalIndicatorsReportDto>> {
    // Asegurar que las fechas sean válidas
    if (!fromDate || !toDate) {
      throw new Error('Las fechas son requeridas');
    }

    // Convertir a string en formato ISO sin timezone
    const formatDate = (date: Date | string) => {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) {
        throw new Error('Fecha inválida');
      }
      return dateObj.toISOString().split('T')[0];
    };

    const params: any = {
      from: formatDate(fromDate),
      to: formatDate(toDate)
    };

    if (areaId !== null && areaId !== undefined) {
      params.areaId = areaId.toString();
    }

    if (threshold !== undefined && threshold !== null) {
      params.threshold = threshold.toString();
    }
    
    return this.http.get<ApiResponse<CriticalIndicatorsReportDto>>(
      `${this.baseUrl}/report/critical-indicators`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  getExecutiveMonthlyReport(year?: number, month?: number): Observable<ApiResponse<ExecutiveMonthlyReportDto>> {
    const params: any = {};
    
    if (year !== undefined && year !== null) {
      params.year = year.toString();
    }
    
    if (month !== undefined && month !== null) {
      params.month = month.toString();
    }
    
    return this.http.get<ApiResponse<ExecutiveMonthlyReportDto>>(
      `${this.baseUrl}/report/executive-monthly`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

        generateExcelReport(areaId: number, fromDate: Date | string, toDate: Date | string): Observable<Blob> {
        if (!fromDate || !toDate) {
          throw new Error('Las fechas son requeridas');
        }

        const formatDate = (date: Date | string) => {
          const dateObj = typeof date === 'string' ? new Date(date) : date;
          if (isNaN(dateObj.getTime())) {
            throw new Error('Fecha inválida');
          }
          return dateObj.toISOString().split('T')[0];
        };

        const params = {
          from: formatDate(fromDate),
          to: formatDate(toDate)
        };

        return this.http.get(`${this.baseUrl}/report/area/${areaId}/export/excel`, {
          headers: this.getHeaders(),
          params: params,
          responseType: 'blob'
        });
      }

      generatePdfReport(areaId: number, fromDate: Date | string, toDate: Date | string): Observable<Blob> {
        if (!fromDate || !toDate) {
          throw new Error('Las fechas son requeridas');
        }

        const formatDate = (date: Date | string) => {
          const dateObj = typeof date === 'string' ? new Date(date) : date;
          if (isNaN(dateObj.getTime())) {
            throw new Error('Fecha inválida');
          }
          return dateObj.toISOString().split('T')[0];
        };

        const params = {
          from: formatDate(fromDate),
          to: formatDate(toDate)
        };

        return this.http.get(`${this.baseUrl}/report/area/${areaId}/export/pdf`, {
          headers: this.getHeaders(),
          params: params,
          responseType: 'blob'
        });
      }

      exportExecutiveMonthlyReportToPdf(year?: number, month?: number): Observable<Blob> {
        const params: any = {};
        
        if (year !== undefined && year !== null) {
          params.year = year.toString();
        }
        
        if (month !== undefined && month !== null) {
          params.month = month.toString();
        }

        return this.http.get(`${this.baseUrl}/report/executive-monthly/export/pdf`, {
          headers: this.getHeaders(),
          params: params,
          responseType: 'blob'
        });
      }

      exportCriticalIndicatorsToExcel(areaId: number | null, fromDate: Date | string, toDate: Date | string, threshold?: number): Observable<Blob> {
        if (!fromDate || !toDate) {
          throw new Error('Las fechas son requeridas');
        }

        const formatDate = (date: Date | string) => {
          const dateObj = typeof date === 'string' ? new Date(date) : date;
          if (isNaN(dateObj.getTime())) {
            throw new Error('Fecha inválida');
          }
          return dateObj.toISOString().split('T')[0];
        };

        const params: any = {
          from: formatDate(fromDate),
          to: formatDate(toDate)
        };

        if (areaId !== null && areaId !== undefined) {
          params.areaId = areaId.toString();
        }

        if (threshold !== undefined && threshold !== null) {
          params.threshold = threshold.toString();
        }

        return this.http.get(`${this.baseUrl}/report/critical-indicators/export/excel`, {
          headers: this.getHeaders(),
          params: params,
          responseType: 'blob'
        });
      }

      exportCriticalIndicatorsToPdf(areaId: number | null, fromDate: Date | string, toDate: Date | string, threshold?: number): Observable<Blob> {
        if (!fromDate || !toDate) {
          throw new Error('Las fechas son requeridas');
        }

        const formatDate = (date: Date | string) => {
          const dateObj = typeof date === 'string' ? new Date(date) : date;
          if (isNaN(dateObj.getTime())) {
            throw new Error('Fecha inválida');
          }
          return dateObj.toISOString().split('T')[0];
        };

        const params: any = {
          from: formatDate(fromDate),
          to: formatDate(toDate)
        };

        if (areaId !== null && areaId !== undefined) {
          params.areaId = areaId.toString();
        }

        if (threshold !== undefined && threshold !== null) {
          params.threshold = threshold.toString();
        }

        return this.http.get(`${this.baseUrl}/report/critical-indicators/export/pdf`, {
          headers: this.getHeaders(),
          params: params,
          responseType: 'blob'
        });
      }
}
