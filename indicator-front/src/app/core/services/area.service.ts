import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/user.model';
import { AreaCreateDto, AreaDto, AreaUpdateDto, PagedResult } from '../models/area.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class AreaService extends BaseService {

  protected get apiUrl(): string {
    return `${environment.indicatorApiUrl}/Area`;
  }

  getAreas(): Observable<ApiResponse<AreaDto[]>> {
    return this.get<ApiResponse<AreaDto[]>>('');
  }

  getAreasForUser(userId: number): Observable<ApiResponse<AreaDto>> {
    // Endpoint: GET /area/{userId} (si existe) o usar el mismo endpoint
    console.log('AreaService - getAreasForUser - URL:', `${this.apiUrl}/user/${userId}`);
    return this.get<ApiResponse<AreaDto>>(`/user/${userId}`);
  }

  getAreaById(id: number): Observable<ApiResponse<AreaDto>> {
    // Endpoint: GET /area/get-area-by-id/{idArea}
    console.log('AreaService - getAreaById - URL:', `${this.apiUrl}/get-area-by-id/${id}`);
    return this.get<ApiResponse<AreaDto>>(`/get-area-by-id/${id}`);
  }

  createArea(areaDto: AreaCreateDto): Observable<ApiResponse<AreaDto>> {
    // Endpoint: POST /area
    console.log('AreaService - createArea - URL:', `${this.apiUrl}`);
    return this.post<ApiResponse<AreaDto>>('', areaDto, true, 'Creando área...');
  }

  updateArea(id: number, areaDto: AreaUpdateDto): Observable<ApiResponse<AreaDto>> {
    // Endpoint: PUT /area/{idArea}
    console.log('AreaService - updateArea - URL:', `${this.apiUrl}/${id}`);
    return this.put<ApiResponse<AreaDto>>(`/${id}`, areaDto, true, 'Actualizando área...');
  }

  deleteArea(id: number): Observable<any> {
    // Endpoint: DELETE /area/{idArea}
    console.log('AreaService - deleteArea - URL:', `${this.apiUrl}/${id}`);
    return this.delete<any>(`/${id}`, true, 'Eliminando área...');
  }

  getPagedAreas(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<AreaDto>> {
    console.log('Llamando a getPagedAreas con:', { pageNumber, pageSize });
    console.log('AreaService - getPagedAreas - URL:', `${this.apiUrl}/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
    // Endpoint: GET /area/paged?pageNumber={pageNumber}&pageSize={pageSize}
    return this.get<PagedResult<AreaDto>>(`/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
