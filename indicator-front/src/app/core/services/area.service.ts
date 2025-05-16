import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {ApiResponse} from '../models/user.model';
import {AreaCreateDto, AreaDto, AreaUpdateDto} from '../models/area.model';

@Injectable({
  providedIn: 'root'
})
export class AreaService {

  private apiUrl = `${environment.indicatorApiUrl}/areas`;
  private readonly http = inject(HttpClient);

  getAreas(): Observable<ApiResponse<AreaDto[]>> {
    return this.http.get<ApiResponse<AreaDto[]>>(`${this.apiUrl}/get-all-areas`);
  }

  getAreaById(id: number): Observable<ApiResponse<AreaDto>> {
    return this.http.get<ApiResponse<AreaDto>>(`${this.apiUrl}/get-area-by-id/${id}`);
  }

  createArea(areaDto: AreaCreateDto): Observable<ApiResponse<AreaDto>> {
    return this.http.post<ApiResponse<AreaDto>>(`${this.apiUrl}/`, areaDto);
  }

  updateArea(id: number, areaDto: AreaUpdateDto): Observable<ApiResponse<AreaDto>> {
    return this.http.put<ApiResponse<AreaDto>>(`${this.apiUrl}/${id}`, areaDto);
  }

}
