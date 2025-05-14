import {inject, Injectable} from '@angular/core';
import {environment} from '../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable, tap} from 'rxjs';
import {ApiResponse, UserDto} from '../core/models/user/user.model';
import {LoginDto, LoginResponseDto, RegisterDto} from '../core/auth/auth.model';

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
          // Automaticamente guardar datos en localStorage cuando el login es exitoso
          if (response.success && response.data) {
            this.setToken(response.data.token);
            this.setUser(response.data.user);
          }
        })
      );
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
