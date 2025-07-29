import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface IndicatorSummaryDto {
  id: number;
  name: string;
  currentValue: number;
  targetValue: number;
  percentage: number;
  unit: string;
  trend: string;
  color: string;
  status: string;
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
  fromDate: Date;
  toDate: Date;
  includeInactive?: boolean;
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

  getIndicatorSummariesByArea(areaId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<IndicatorSummaryDto[]>> {
    const params = {
      from: fromDate.toISOString(),
      to: toDate.toISOString()
    };
    
    return this.http.get<ApiResponse<IndicatorSummaryDto[]>>(
      `${this.baseUrl}/report/area/${areaId}/summary`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  getAreaSummary(areaId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<AreaSummaryDto>> {
    const params = {
      from: fromDate.toISOString(),
      to: toDate.toISOString()
    };
    
    return this.http.get<ApiResponse<AreaSummaryDto>>(
      `${this.baseUrl}/report/area/${areaId}/summary`,
      { 
        headers: this.getHeaders(),
        params: params
      }
    );
  }

  // Métodos temporales para exportación hasta que se implementen en el backend
  generateExcelReport(filters: ReportFilters): Observable<Blob> {
    // Mock response hasta que se implemente en el backend
    return new Observable(observer => {
      setTimeout(() => {
        const mockBlob = new Blob(['Mock Excel Data'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        observer.next(mockBlob);
        observer.complete();
      }, 1000);
    });
  }

  generatePdfReport(filters: ReportFilters): Observable<Blob> {
    // Mock response hasta que se implemente en el backend
    return new Observable(observer => {
      setTimeout(() => {
        const mockBlob = new Blob(['Mock PDF Data'], { type: 'application/pdf' });
        observer.next(mockBlob);
        observer.complete();
      }, 1000);
    });
  }
}
