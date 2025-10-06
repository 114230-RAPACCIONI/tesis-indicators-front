import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpStatusCode } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { IndicatorRecordDto, IndicatorRecordCreateDto } from '../models/indicatorRecord.model';

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root'
})
export class IndicatorRecordsService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllIndicatorRecords(): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/get-all-indicator-records`, {
      headers: this.getHeaders()
    });
  }

  getIndicatorRecordById(idIndicator: number): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.http.get<ApiResponse<IndicatorRecordDto>>(`${this.baseUrl}/indicatorrecord/indicator-records-by-id/${idIndicator}`, {
      headers: this.getHeaders()
    });
  }

  createIndicatorRecord(recordData: IndicatorRecordCreateDto): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.http.post<ApiResponse<IndicatorRecordDto>>(`${this.baseUrl}/indicatorrecord`, recordData, {
      headers: this.getHeaders()
    });
  }

  deleteIndicatorRecord(id: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/indicatorrecord/${id}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsByArea(areaId: number): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/area/${areaId}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsByAreaAndDate(areaId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/area/${areaId}/range?from=${fromStr}&to=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsByIndicatorAndDate(indicatorId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/indicator/${indicatorId}/range?from=${fromStr}&to=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getPagedIndicatorRecords(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorRecordDto>> {
    return this.http.get<PagedResult<IndicatorRecordDto>>(`${this.baseUrl}/indicatorrecord/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
