import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {RoleDto} from '../models/roles/role.model';
import {ApiResponse} from '../models/user/user.model';

@Injectable({
  providedIn: 'root'
})
export class RoleService {

  private apiUrl = `${environment.indicatorApiUrl}/roles`;
  private readonly http = inject(HttpClient);

  getRoles(): Observable<ApiResponse<RoleDto[]>> {
    return this.http.get<ApiResponse<RoleDto[]>>(`${this.apiUrl}/get-all-roles`);
  }

  getRoleById(id: number): Observable<RoleDto> {
    return this.http.get<RoleDto>(`${this.apiUrl}/get-role-by-Id/${id}`);
  }




}
