import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { CreateActivationRequestDto, CreateActivationResponseDto, CompleteActivationRequestDto } from '../models/user.model';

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
export class RegisterUserService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  registerUser(userData: CreateActivationRequestDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/admin/register-user`, userData, {
      headers: this.getHeaders()
    });
  }

  completeRegistration(activationData: CompleteActivationRequestDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/complete-registration`, activationData);
  }

  getInactiveUsers(): Observable<ApiResponse<CreateActivationResponseDto[]>> {
    return this.http.get<ApiResponse<CreateActivationResponseDto[]>>(`${this.baseUrl}/inactive`, {
      headers: this.getHeaders()
    });
  }

  resendActivationEmail(email: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/resend-activation`, email);
  }

  getPagedInactiveUsers(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<CreateActivationResponseDto>> {
    return this.http.get<PagedResult<CreateActivationResponseDto>>(`${this.baseUrl}/users/inactive-paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
