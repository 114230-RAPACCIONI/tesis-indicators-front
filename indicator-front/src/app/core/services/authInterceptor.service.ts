import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    
    console.log('AuthInterceptor: URL de la petición:', request.url);
    console.log('AuthInterceptor: Token presente:', !!token);
    console.log('AuthInterceptor: Token completo:', token);

    if (token) {
      const cloned = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('AuthInterceptor: Headers de la petición clonada:', cloned.headers);
      
      return next.handle(cloned).pipe(
        catchError((error: HttpErrorResponse) => {
          console.error('AuthInterceptor: Error en petición:', error);
          if (error.status === 401 && !request.url.includes('auth')) {
            console.log('AuthInterceptor: Error 401, haciendo logout');
            this.authService.logout();
          }
          return throwError(() => error);
        })
      );
    }

    console.log('AuthInterceptor: No hay token, enviando petición sin autorización');
    return next.handle(request);
  }
}
