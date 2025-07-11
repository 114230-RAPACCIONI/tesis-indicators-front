import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { HttpStatusCode } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiResponse, UpdateUserDto, UserDto } from '../models/user.model';
import { ChangePasswordDto, ForgotPasswordDto, LoginDto, LoginResponseDto, RegisterDto } from '../models/auth.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService extends BaseService {

  protected get apiUrl(): string {
    return `${environment.indicatorApiUrl}/auth`;
  }

  register(registerData: RegisterDto): Observable<ApiResponse<UserDto>> {
    return this.post<ApiResponse<UserDto>>('/register', registerData, true, 'Registrando...');
  }

  login(loginData: LoginDto): Observable<ApiResponse<LoginResponseDto>> {
    return this.post<ApiResponse<LoginResponseDto>>('/login', loginData, true, 'Iniciando sesión...')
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
    return this.post<ApiResponse<string>>('/forgot-password', email, true, 'Enviando email...');
  }

  changePassword(changePasswordDto: ChangePasswordDto): Observable<ApiResponse<HttpStatusCode>> {
    return this.put<ApiResponse<HttpStatusCode>>('/change-password', changePasswordDto, true, 'Cambiando contraseña...');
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
    return !this.isTokenExpired(token);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirigir al login después del logout
    window.location.href = '/login';
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp < currentTime;
    } catch (error) {
      console.error('Error al validar token:', error);
      return true;
    }
  }

  // Método para renovar token automáticamente
  refreshToken(): Observable<ApiResponse<LoginResponseDto>> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return new Observable(observer => {
        observer.error('No refresh token available');
      });
    }

    return this.http.post<ApiResponse<LoginResponseDto>>(`${this.apiUrl}/refresh-token`, { refreshToken })
      .pipe(
        tap(response => {
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setUser(response.data.user);
          }
        })
      );
  }
}
