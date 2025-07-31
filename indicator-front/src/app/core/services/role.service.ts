import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { map } from 'rxjs/operators';
import {ApiResponse, PagedResult} from '../models/area.model';
import {RoleCreateDto, RoleDto, RoleUpdateDto} from '../models/role.model';


@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllRoles(): Observable<ApiResponse<RoleDto[]>> {
    return this.http.get<ApiResponse<RoleDto[]>>(`${this.baseUrl}/roles/get-all-roles`, {
      headers: this.getHeaders()
    });
  }

  getRoleById(id: number): Observable<ApiResponse<RoleDto>> {
    return this.http.get<ApiResponse<RoleDto>>(`${this.baseUrl}/roles/get-role-by-Id/${id}`, {
      headers: this.getHeaders()
    });
  }

  createRole(role: RoleCreateDto): Observable<ApiResponse<RoleDto>> {
    return this.http.post<ApiResponse<RoleDto>>(`${this.baseUrl}/roles`, role, {
      headers: this.getHeaders()
    });
  }

  updateRole(id: number, role: RoleUpdateDto): Observable<ApiResponse<RoleDto>> {
    return this.http.put<ApiResponse<RoleDto>>(`${this.baseUrl}/roles/${id}`, role, {
      headers: this.getHeaders()
    });
  }

  deleteRole(id: number): Observable<ApiResponse<number>> {
    return this.http.delete<ApiResponse<number>>(`${this.baseUrl}/roles/${id}`, {
      headers: this.getHeaders()
    });
  }

  // Método temporal para paginación - usar getAllRoles por ahora
  getPagedRoles(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<RoleDto>> {
    return this.http.get<ApiResponse<RoleDto[]>>(`${this.baseUrl}/roles/get-all-roles`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => ({
        items: response.data || [],
        totalCount: response.data?.length || 0,
        pageNumber: pageNumber,
        pageSize: pageSize
      }))
    );
  }

  getActiveRoles(): Observable<ApiResponse<RoleDto[]>> {
    return this.http.get<ApiResponse<RoleDto[]>>(`${this.baseUrl}/roles/get-all-roles`, {
      headers: this.getHeaders()
    });
  }

  assignRoleToUser(userId: number, roleId: number): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(
      `${this.baseUrl}/roles/${roleId}/assign-user/${userId}`,
      {},
      { headers: this.getHeaders() }
    );
  }

  removeRoleFromUser(userId: number, roleId: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(
      `${this.baseUrl}/roles/${roleId}/remove-user/${userId}`,
      { headers: this.getHeaders() }
    );
  }
}
