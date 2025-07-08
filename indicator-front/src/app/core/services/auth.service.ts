import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient, HttpStatusCode} from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {ApiResponse, UpdateUserDto, UserDto} from '../models/user.model';
import {ChangePasswordDto, ForgotPasswordDto, LoginDto, LoginResponseDto, RegisterDto} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.indicatorApiUrl}/auth`;
  private readonly http = inject(HttpClient);

  register(registerData: RegisterDto): Observable<ApiResponse<UserDto>> {
    return this.http.post<ApiResponse<UserDto>>(`${this.apiUrl}/register`, registerData);
  }

  login(loginData: LoginDto): Observable<ApiResponse<LoginResponseDto>> {
    return this.http.post<ApiResponse<LoginResponseDto>>(`${this.apiUrl}/login`, loginData)
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setUser(response.data.user);
          }
        })
      );
  }

  sendForgotPasswordEmail(email: ForgotPasswordDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.apiUrl}/forgot-password`, email);
  }

  changePassword(changePasswordDto: ChangePasswordDto): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.put<ApiResponse<HttpStatusCode>>(`${this.apiUrl}/change-password`, changePasswordDto);
  }

  private setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  private setUser(user: UserDto): void {
    localStorage.setItem('user', JSON.stringify(user));
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): UserDto | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // TODO: descomentar isTokenExpired
    // return !this.isTokenExpired(token);
    return true;
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  // private isTokenExpired(token: string): boolean {
  //   try {
  //     const payload = JSON.parse(atob(token.split('.')[1]));
  //     const currentTime = Math.floor(Date.now() / 1000);
  //     return payload.exp < currentTime;
  //   } catch (error) {
  //     return true;
  //   }
  // }
}
