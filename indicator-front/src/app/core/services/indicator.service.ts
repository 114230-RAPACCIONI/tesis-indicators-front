import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpStatusCode } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { IndicatorDto, IndicatorCreateDto, IndicatorUpdateDto } from '../models/indicator.model';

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
export class IndicatorService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllIndicators(): Observable<ApiResponse<IndicatorDto[]>> {
    return this.http.get<ApiResponse<IndicatorDto[]>>(`${this.baseUrl}/indicador/get-all-indicators`, {
      headers: this.getHeaders()
    });
  }

  getIndicators(): Observable<ApiResponse<IndicatorDto[]>> {
    return this.getAllIndicators();
  }

  getIndicatorById(idIndicator: number): Observable<ApiResponse<IndicatorDto>> {
    return this.http.get<ApiResponse<IndicatorDto>>(`${this.baseUrl}/indicador/get-indicator-by-id/${idIndicator}`, {
      headers: this.getHeaders()
    });
  }

  createIndicator(indicatorData: IndicatorCreateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.http.post<ApiResponse<IndicatorDto>>(`${this.baseUrl}/indicador`, indicatorData, {
      headers: this.getHeaders()
    });
  }

  updateIndicator(idIndicator: number, indicatorData: IndicatorUpdateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.http.put<ApiResponse<IndicatorDto>>(`${this.baseUrl}/indicador/${idIndicator}`, indicatorData, {
      headers: this.getHeaders()
    });
  }

  deleteIndicator(idIndicator: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/indicador/${idIndicator}`, {
      headers: this.getHeaders()
    });
  }

  getPagedIndicators(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorDto>> {
    return this.http.get<PagedResult<IndicatorDto>>(`${this.baseUrl}/indicador/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }

  getIndicatorsByType(type: string): Observable<ApiResponse<IndicatorDto[]>> {
    return this.http.get<ApiResponse<IndicatorDto[]>>(`${this.baseUrl}/indicador/get-by-type/${type}`, {
      headers: this.getHeaders()
    });
  }
}
