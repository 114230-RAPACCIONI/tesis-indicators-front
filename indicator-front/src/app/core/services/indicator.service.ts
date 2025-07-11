import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import { PagedResult } from '../models/area.model';
import { IndicatorCreateDto, IndicatorDto, IndicatorUpdateDto } from '../models/indicator.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class IndicatorService extends BaseService {

  protected get apiUrl(): string {
    return `${environment.indicatorApiUrl}/indicador`;
  }

  getIndicators(): Observable<ApiResponse<IndicatorDto[]>> {
    return this.get<ApiResponse<IndicatorDto[]>>('/get-all-indicators');
  }

  getIndicatorById(id: number): Observable<ApiResponse<IndicatorDto>> {
    return this.get<ApiResponse<IndicatorDto>>(`/get-indicator-by-id/${id}`);
  }

  createIndicator(indicatorDto: IndicatorCreateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.post<ApiResponse<IndicatorDto>>('', indicatorDto, true, 'Creando indicador...');
  }

  updateIndicator(id: number, indicatorDto: IndicatorUpdateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.put<ApiResponse<IndicatorDto>>(`/${id}`, indicatorDto, true, 'Actualizando indicador...');
  }

  deleteIndicator(id: number): Observable<any> {
    return this.delete<any>(`/${id}`, true, 'Eliminando indicador...');
  }

  getPagedIndicator(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorDto>> {
    return this.get<PagedResult<IndicatorDto>>(`/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
