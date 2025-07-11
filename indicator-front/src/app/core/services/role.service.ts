import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { Observable } from 'rxjs';
import { RoleDto } from '../models/role.model';
import { ApiResponse } from '../models/user.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class RoleService extends BaseService {

  protected get apiUrl(): string {
    // Según la documentación del backend, las rutas de roles están en /roles (sin /api)
    return `${environment.indicatorApiUrl.replace('/api', '')}/roles`;
  }

  getRoles(): Observable<ApiResponse<RoleDto[]>> {
    console.log('Llamando a getRoles desde RoleService');
    return this.get<ApiResponse<RoleDto[]>>('/get-all-roles');
  }

  getRoleById(id: number): Observable<ApiResponse<RoleDto>> {
    return this.get<ApiResponse<RoleDto>>(`/get-role-by-Id/${id}`);
  }

  createRole(roleDto: any): Observable<ApiResponse<RoleDto>> {
    return this.post<ApiResponse<RoleDto>>('', roleDto, true, 'Creando rol...');
  }

  updateRole(id: number, roleDto: any): Observable<ApiResponse<RoleDto>> {
    return this.put<ApiResponse<RoleDto>>(`/${id}`, roleDto, true, 'Actualizando rol...');
  }

  deleteRole(id: number): Observable<any> {
    return this.delete<any>(`/${id}`, true, 'Eliminando rol...');
  }
}
