import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {IndicatorSummaryDto} from '../models/indicatorSummary.model';
import {ApiResponse} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private apiUrl = `${environment.indicatorApiUrl}/report/area`;
  private readonly http = inject(HttpClient);

  getIndicatorSummary(areaId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorSummaryDto>> {
    const params = {
      from: from.toISOString(), to: to.toISOString()
    };

    return this.http.get<ApiResponse<IndicatorSummaryDto>>(`${this.apiUrl}/${areaId}/summary`, { params });
  }
}
