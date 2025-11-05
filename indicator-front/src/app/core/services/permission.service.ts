import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { ApiResponse } from '../models/area.model';
import {
  PermissionDto,
  CreatePermissionDto,
  UpdatePermissionDto,
  AssignPermissionsToRoleDto
} from '../models/permission.model';

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  private readonly http = inject(HttpClient);
  private baseUrl = environment.indicatorApiUrl;

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllPermissions(): Observable<ApiResponse<PermissionDto[]>> {
    return this.http.get<ApiResponse<PermissionDto[]>>(
      `${this.baseUrl}/permission/get-all-permissions`,
      { headers: this.getHeaders() }
    );
  }

  getPermissionById(id: number): Observable<ApiResponse<PermissionDto>> {
    return this.http.get<ApiResponse<PermissionDto>>(
      `${this.baseUrl}/permission/get-permission-by-id/${id}`,
      { headers: this.getHeaders() }
    );
  }

  getPermissionsByCategory(category: string): Observable<ApiResponse<PermissionDto[]>> {
    return this.http.get<ApiResponse<PermissionDto[]>>(
      `${this.baseUrl}/permission/get-permissions-by-category/${category}`,
      { headers: this.getHeaders() }
    );
  }

  getPermissionsByRole(roleId: number): Observable<ApiResponse<PermissionDto[]>> {
    return this.http.get<ApiResponse<PermissionDto[]>>(
      `${this.baseUrl}/permission/get-permissions-by-role/${roleId}`,
      { headers: this.getHeaders() }
    );
  }

  createPermission(permission: CreatePermissionDto): Observable<ApiResponse<PermissionDto>> {
    return this.http.post<ApiResponse<PermissionDto>>(
      `${this.baseUrl}/permission`,
      permission,
      { headers: this.getHeaders() }
    );
  }

  updatePermission(id: number, permission: UpdatePermissionDto): Observable<ApiResponse<PermissionDto>> {
    return this.http.put<ApiResponse<PermissionDto>>(
      `${this.baseUrl}/permission/${id}`,
      permission,
      { headers: this.getHeaders() }
    );
  }

  deletePermission(id: number): Observable<ApiResponse<number>> {
    return this.http.delete<ApiResponse<number>>(
      `${this.baseUrl}/permission/${id}`,
      { headers: this.getHeaders() }
    );
  }

  assignPermissionsToRole(dto: AssignPermissionsToRoleDto): Observable<ApiResponse<boolean>> {
    return this.http.post<ApiResponse<boolean>>(
      `${this.baseUrl}/permission/assign-to-role`,
      dto,
      { headers: this.getHeaders() }
    );
  }

  removePermissionFromRole(roleId: number, permissionId: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(
      `${this.baseUrl}/permission/remove-from-role/${roleId}/${permissionId}`,
      { headers: this.getHeaders() }
    );
  }

  hasPermission(roleId: number, resource: string, action: string): Observable<ApiResponse<boolean>> {
    return this.http.get<ApiResponse<boolean>>(
      `${this.baseUrl}/permission/has-permission/${roleId}/${resource}/${action}`,
      { headers: this.getHeaders() }
    );
  }
}
