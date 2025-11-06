import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface ExportOptions {
  includeAreas?: boolean;
  includeIndicators?: boolean;
  includeIndicatorRecords?: boolean;
  includeUsers?: boolean;
  includeRoles?: boolean;
  includePermissions?: boolean;
  includeAlerts?: boolean;
  recordsFromDate?: string;
  recordsToDate?: string;
  areaId?: number;
  indicatorId?: number;
}

export interface ExportData {
  exportDate: string;
  exportUserId?: string;
  exportUserName?: string;
  options: ExportOptions;
  data?: {
    areas?: any[];
    indicators?: any[];
    indicatorRecords?: any[];
    users?: any[];
    roles?: any[];
    permissions?: any[];
    alerts?: any[];
  };
}

export interface ImportOptions {
  importAreas?: boolean;
  importIndicators?: boolean;
  importIndicatorRecords?: boolean;
  importUsers?: boolean;
  importRoles?: boolean;
  importPermissions?: boolean;
  importAlerts?: boolean;
  skipExistingAreas?: boolean;
  skipExistingIndicators?: boolean;
  skipExistingRecords?: boolean;
  updateExistingAreas?: boolean;
  updateExistingIndicators?: boolean;
}

export interface ImportData {
  options: ImportOptions;
  data?: {
    areas?: any[];
    indicators?: any[];
    indicatorRecords?: any[];
    users?: any[];
    roles?: any[];
    permissions?: any[];
    alerts?: any[];
  };
}

export interface ImportResult {
  success: boolean;
  message?: string;
  statistics: {
    areasImported: number;
    areasSkipped: number;
    areasUpdated: number;
    indicatorsImported: number;
    indicatorsSkipped: number;
    indicatorsUpdated: number;
    recordsImported: number;
    recordsSkipped: number;
    usersImported: number;
    usersSkipped: number;
    rolesImported: number;
    rolesSkipped: number;
    permissionsImported: number;
    permissionsSkipped: number;
    alertsImported: number;
    alertsSkipped: number;
    totalProcessed: number;
    totalSuccessful: number;
    totalFailed: number;
  };
  warnings: string[];
  errors: string[];
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ImportExportService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.indicatorApiUrl}/api/ImportExport`;

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Exporta datos del sistema a formato JSON
   */
  exportData(options: ExportOptions): Observable<ApiResponse<ExportData>> {
    return this.http.post<ApiResponse<ExportData>>(
      `${this.baseUrl}/export`,
      options,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Descarga un archivo JSON con los datos exportados
   */
  exportDataAsFile(options: ExportOptions): Observable<Blob> {
    return this.http.post(
      `${this.baseUrl}/export/download`,
      options,
      {
        headers: this.getHeaders(),
        responseType: 'blob'
      }
    );
  }

  /**
   * Importa datos desde un objeto JSON al sistema
   */
  importData(importData: ImportData): Observable<ApiResponse<ImportResult>> {
    return this.http.post<ApiResponse<ImportResult>>(
      `${this.baseUrl}/import`,
      importData,
      { headers: this.getHeaders() }
    );
  }
}

