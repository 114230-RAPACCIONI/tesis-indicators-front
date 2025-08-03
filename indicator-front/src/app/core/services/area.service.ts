import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpStatusCode } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { AreaDto, AreaCreateDto, AreaUpdateDto } from '../models/area.model';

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
export class AreaService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getVisibleAreas(): Observable<ApiResponse<AreaDto[]>> {
    return this.http.get<ApiResponse<AreaDto[]>>(`${this.baseUrl}/area`, {
      headers: this.getHeaders()
    });
  }

  getUserAreas(): Observable<ApiResponse<AreaDto[]>> {
    return this.http.get<ApiResponse<AreaDto[]>>(`${this.baseUrl}/area`, {
      headers: this.getHeaders()
    });
  }

  getAllAreas(): Observable<ApiResponse<AreaDto[]>> {
    return this.http.get<ApiResponse<AreaDto[]>>(`${this.baseUrl}/area`, {
      headers: this.getHeaders()
    });
  }

  getAreaById(idArea: number): Observable<ApiResponse<AreaDto>> {
    return this.http.get<ApiResponse<AreaDto>>(`${this.baseUrl}/area/get-area-by-id/${idArea}`, {
      headers: this.getHeaders()
    });
  }

  createArea(areaData: AreaCreateDto): Observable<ApiResponse<AreaDto>> {
    return this.http.post<ApiResponse<AreaDto>>(`${this.baseUrl}/area`, areaData, {
      headers: this.getHeaders()
    });
  }

  updateArea(idArea: number, areaData: AreaUpdateDto): Observable<ApiResponse<AreaDto>> {
    return this.http.put<ApiResponse<AreaDto>>(`${this.baseUrl}/area/${idArea}`, areaData, {
      headers: this.getHeaders()
    });
  }

  deleteArea(idArea: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/area/${idArea}`, {
      headers: this.getHeaders()
    });
  }

  getPagedAreas(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<AreaDto>> {
    return this.http.get<PagedResult<AreaDto>>(`${this.baseUrl}/area/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
