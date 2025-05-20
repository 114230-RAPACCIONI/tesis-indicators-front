import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {ApiResponse} from '../models/user.model';
import {AreaCreateDto, AreaDto, AreaUpdateDto, PagedResult} from '../models/area.model';
import {IndicatorCreateDto, IndicatorDto, IndicatorUpdateDto} from '../models/indicator.model';

@Injectable({
  providedIn: 'root'
})
export class IndicatorService {

  private apiUrl = `${environment.indicatorApiUrl}/indicators`;
  private readonly http = inject(HttpClient);

  getIndicators(): Observable<ApiResponse<IndicatorDto[]>> {
    return this.http.get<ApiResponse<IndicatorDto[]>>(`${this.apiUrl}/get-all-indicators`);
  }

  getIndicatorById(id: number): Observable<ApiResponse<IndicatorDto>> {
    return this.http.get<ApiResponse<IndicatorDto>>(`${this.apiUrl}/get-indicator-by-Id/${id}`);
  }

  createIndicator(indicatorDto: IndicatorCreateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.http.post<ApiResponse<IndicatorDto>>(`${this.apiUrl}`, indicatorDto);
  }

  updateIndicator(id: number, indicatorDto: IndicatorUpdateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.http.put<ApiResponse<IndicatorDto>>(`${this.apiUrl}/${id}`, indicatorDto);
  }

  deleteIndicator(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getPagedIndicator(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorDto>> {
    return this.http.get<PagedResult<IndicatorDto>>(`${this.apiUrl}/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }


}
