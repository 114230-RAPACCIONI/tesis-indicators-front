import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {
  ApiResponse,
  CompleteActivationRequestDto,
  CreateActivationRequestDto,
  CreateActivationResponseDto
} from '../models/user.model';
import {AreaCreateDto, AreaDto, AreaUpdateDto, PagedResult} from '../models/area.model';
import {IndicatorCreateDto, IndicatorDto, IndicatorUpdateDto} from '../models/indicator.model';
import {IndicatorRecordCreateDto, IndicatorRecordDto} from '../models/indicatorRecord.model';

@Injectable({
  providedIn: 'root'
})
export class IndicatorRecordsService {

  private apiUrl = `${environment.indicatorApiUrl}/indicator-records`;
  private readonly http = inject(HttpClient);

  getIndicatorRecords(): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.apiUrl}/get-all-indicator-records`);
  }

  getIndicatorRecordById(idIndicator: number): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.http.get<ApiResponse<IndicatorRecordDto>>(`${this.apiUrl}/indicator-records-by-id/${idIndicator}`);
  }

  createIndicatorRecord(indicatorDto: IndicatorRecordCreateDto): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.http.post<ApiResponse<IndicatorRecordDto>>(`${this.apiUrl}`, indicatorDto);
  }

  deleteIndicatorRecords(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  getRecordsByArea(areaId: number): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.apiUrl}/area/${areaId}`);
  }

  getRecordsByAreaAndDate(areaId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const params = {
      from: from.toISOString(), to: to.toISOString()
    };

    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.apiUrl}/area/${areaId}/range`, { params });
  }

  getRecordsByIndicatorAndDate(indicatorId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const params = {
      from: from.toISOString(), to: to.toISOString()
    };

    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.apiUrl}/indicator/${indicatorId}/range`, { params });
  }

  getPagedIndicator(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorRecordDto>> {
    return this.http.get<PagedResult<IndicatorRecordDto>>(`${this.apiUrl}/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
