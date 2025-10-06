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
