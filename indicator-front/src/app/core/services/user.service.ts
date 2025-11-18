import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpStatusCode } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { UserDto, UserUpdateDto } from '../models/user.model';

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllUsers(): Observable<ApiResponse<UserDto[]>> {
    return this.http.get<ApiResponse<UserDto[]>>(`${this.baseUrl}/user/get-all-users`, {
      headers: this.getHeaders()
    });
  }

  getUserById(idUser: number): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/user/get-user-by-id/${idUser}`, {
      headers: this.getHeaders()
    });
  }

  getUserByEmail(email: string): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/user/get-user-by-email/${email}`, {
      headers: this.getHeaders()
    });
  }

  updateUser(idUser: number, userData: UserUpdateDto): Observable<ApiResponse<UserDto>> {
    return this.http.put<ApiResponse<UserDto>>(`${this.baseUrl}/user/${idUser}`, userData, {
      headers: this.getHeaders()
    });
  }

  deleteUser(idUser: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/user/${idUser}`, {
      headers: this.getHeaders()
    });
  }

  updateUserStatus(id: number, isActive: boolean): Observable<ApiResponse<boolean>> {
    return this.http.patch<ApiResponse<boolean>>(`${this.baseUrl}/user/${id}/status?isActive=${isActive}`, {}, {
      headers: this.getHeaders()
    });
  }

  getPagedUsers(pageNumber: number = 1, pageSize: number = 10, searchTerm?: string): Observable<PagedResult<UserDto>> {
    let url = `${this.baseUrl}/user/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`;
    if (searchTerm) {
      url += `&searchTerm=${encodeURIComponent(searchTerm)}`;
    }
    return this.http.get<PagedResult<UserDto>>(url, {
      headers: this.getHeaders()
    });
  }

  getOwnProfile(): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/user/profile`, {
      headers: this.getHeaders()
    });
  }

  uploadProfilePicture(id: number, file: File): Observable<ApiResponse<string>> {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/user/${id}/upload-photo`, formData, { headers });
  }

  deleteProfilePicture(id: number): Observable<ApiResponse<boolean>> {
    return this.http.delete<ApiResponse<boolean>>(`${this.baseUrl}/user/${id}/delete-photo`, {
      headers: this.getHeaders()
    });
  }

  assignAreas(id: number, areaIds: number[]): Observable<ApiResponse<UserDto>> {
    return this.http.post<ApiResponse<UserDto>>(`${this.baseUrl}/user/${id}/assign-areas`, { AreaIds: areaIds }, {
      headers: this.getHeaders()
    });
  }
}