import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpStatusCode } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { RoleDto, RoleCreateDto, RoleUpdateDto } from '../models/role.model';

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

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
    return this.http.get<ApiResponse<RoleDto>>(`${this.baseUrl}/roles/get-role-by-id/${id}`, {
      headers: this.getHeaders()
    });
  }

  createRole(roleDto: RoleCreateDto): Observable<ApiResponse<RoleDto>> {
    return this.http.post<ApiResponse<RoleDto>>(`${this.baseUrl}/roles`, roleDto, {
      headers: this.getHeaders()
    });
  }

  updateRole(id: number, roleDto: RoleUpdateDto): Observable<ApiResponse<RoleDto>> {
    return this.http.put<ApiResponse<RoleDto>>(`${this.baseUrl}/roles/${id}`, roleDto, {
      headers: this.getHeaders()
    });
  }

  deleteRole(id: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/roles/${id}`, {
      headers: this.getHeaders()
    });
  }
}
