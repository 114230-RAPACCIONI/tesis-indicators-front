import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import { PagedResult } from '../models/area.model';
import { IndicatorRecordCreateDto, IndicatorRecordDto } from '../models/indicatorRecord.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class IndicatorRecordsService extends BaseService {

  protected get apiUrl(): string {
    return `${environment.indicatorApiUrl}/IndicatorRecord`;
  }

  getIndicatorRecords(): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.get<ApiResponse<IndicatorRecordDto[]>>('/get-all-indicator-records');
  }

  getIndicatorRecordById(idIndicator: number): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.get<ApiResponse<IndicatorRecordDto>>(`/indicator-records-by-id/${idIndicator}`);
  }

  createIndicatorRecord(indicatorDto: IndicatorRecordCreateDto): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.post<ApiResponse<IndicatorRecordDto>>('', indicatorDto, true, 'Creando registro...');
  }

  deleteIndicatorRecords(id: number): Observable<any> {
    return this.delete<any>(`/${id}`, true, 'Eliminando registro...');
  }

  getRecordsByArea(areaId: number): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.get<ApiResponse<IndicatorRecordDto[]>>(`/area/${areaId}`);
  }

  getRecordsByAreaAndDate(areaId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const params = {
      from: from.toISOString(), to: to.toISOString()
    };

    return this.get<ApiResponse<IndicatorRecordDto[]>>(`/area/${areaId}/range`, false);
  }

  getRecordsByIndicatorAndDate(indicatorId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const params = {
      from: from.toISOString(), to: to.toISOString()
    };

    return this.get<ApiResponse<IndicatorRecordDto[]>>(`/indicator/${indicatorId}/range`, false);
  }

  getPagedIndicator(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorRecordDto>> {
    return this.get<PagedResult<IndicatorRecordDto>>(`/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
