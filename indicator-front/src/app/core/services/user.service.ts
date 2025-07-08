import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {
  ApiResponse,
  AssignUserAreasRequest,
  UpdateUserDto,
  UserDto
} from '../models/user.model';
import {PagedResult} from '../models/area.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private apiUrl = `${environment.indicatorApiUrl}/users`;
  private readonly http = inject(HttpClient);

  getUsers(): Observable<ApiResponse<UserDto[]>> {
    return this.http.get<ApiResponse<UserDto[]>>(`${this.apiUrl}/get-all-user`);
  }

  getUserById(id: number): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.apiUrl}/get-user-by-id/${id}`);
  }

  getUserByEmail(email: string): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.apiUrl}/get-user-by-email/${email}`);
  }

  updateUser(idUser: number, userDto: UpdateUserDto): Observable<ApiResponse<UserDto>> {
    return this.http.put<ApiResponse<UserDto>>(`${this.apiUrl}/${idUser}`, userDto);
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  updateUserStatus(id: number, isActive: boolean): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/status`, { isActive });
  }

  getPagedUser(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<UserDto>> {
    return this.http.get<PagedResult<UserDto>>(`${this.apiUrl}/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }

  getUserProfile(id: number): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.apiUrl}/get-user-profile/${id}`);
  }

  uploadProfilePicture()  {
    // TODO: implementar metodo para subir o actualizar foto
  }

  assignAreas(userId: number, requestDto: AssignUserAreasRequest): Observable<ApiResponse<UserDto>> {
    return this.http.post<ApiResponse<UserDto>>(`${this.apiUrl}/${userId}/assign-areas`, requestDto);
  }
}
