import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  AssignUserAreasRequest,
  UpdateUserDto,
  UserDto
} from '../models/user.model';
import { PagedResult } from '../models/area.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class UserService extends BaseService {

  protected get apiUrl(): string {
    return `${environment.indicatorApiUrl}/user`;
  }

  getUsers(): Observable<ApiResponse<UserDto[]>> {
    return this.get<ApiResponse<UserDto[]>>('/get-all-users');
  }

  getUserById(id: number): Observable<ApiResponse<UserDto>> {
    return this.get<ApiResponse<UserDto>>(`/get-user-by-id/${id}`);
  }

  getUserByEmail(email: string): Observable<ApiResponse<UserDto>> {
    return this.get<ApiResponse<UserDto>>(`/get-user-by-email/${email}`);
  }

  updateUser(idUser: number, userDto: UpdateUserDto): Observable<ApiResponse<UserDto>> {
    return this.put<ApiResponse<UserDto>>(`/${idUser}`, userDto, true, 'Actualizando usuario...');
  }

  deleteUser(id: number): Observable<any> {
    return this.delete<any>(`/${id}`, true, 'Eliminando usuario...');
  }

  updateUserStatus(id: number, isActive: boolean): Observable<void> {
    return this.patch<void>(`/${id}/status?isActive=${isActive}`, {}, true, 'Actualizando estado...');
  }

  getPagedUser(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<UserDto>> {
    return this.get<PagedResult<UserDto>>(`/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  getUserProfile(): Observable<ApiResponse<UserDto>> {
    return this.get<ApiResponse<UserDto>>('/profile');
  }

  uploadProfilePicture(id: number, file: File): Observable<ApiResponse<any>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.post<ApiResponse<any>>(`/${id}/upload-photo`, formData, true, 'Subiendo foto...');
  }

  assignAreas(userId: number, requestDto: AssignUserAreasRequest): Observable<ApiResponse<UserDto>> {
    return this.post<ApiResponse<UserDto>>(`/${userId}/assign-areas`, requestDto, true, 'Asignando áreas...');
  }
}
