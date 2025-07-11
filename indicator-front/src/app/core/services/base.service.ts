import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { LoadingService } from './loading.service';
import { ErrorHandlerService } from './error-handler.service';
import { ToastService } from './toast.service';

@Injectable()
export abstract class BaseService {
  protected readonly http = inject(HttpClient);
  protected readonly loadingService = inject(LoadingService);
  protected readonly errorHandler = inject(ErrorHandlerService);
  protected readonly toastService = inject(ToastService);

  protected abstract get apiUrl(): string;

  /**
   * Realiza una petición GET con manejo automático de errores y loading
   */
  protected get<T>(url: string, showLoading: boolean = true): Observable<T> {
    const fullUrl = `${this.apiUrl}${url}`;
    console.log('BaseService - GET - URL completa:', fullUrl);
    
    if (showLoading) {
      this.loadingService.show('Cargando datos...');
    }

    return this.http.get<T>(fullUrl).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('BaseService - GET Error:', error);
        console.error('BaseService - GET Error URL:', fullUrl);
        console.error('BaseService - GET Error Status:', error.status);
        console.error('BaseService - GET Error Message:', error.message);
        return this.handleError(error);
      }),
      finalize(() => {
        if (showLoading) {
          this.loadingService.hide();
        }
      })
    );
  }

  /**
   * Realiza una petición POST con manejo automático de errores y loading
   */
  protected post<T>(url: string, data: any, showLoading: boolean = true, loadingMessage: string = 'Guardando...'): Observable<T> {
    const fullUrl = `${this.apiUrl}${url}`;
    console.log('BaseService - POST - URL completa:', fullUrl);
    
    if (showLoading) {
      this.loadingService.show(loadingMessage);
    }

    return this.http.post<T>(fullUrl, data).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('BaseService - POST Error:', error);
        console.error('BaseService - POST Error URL:', fullUrl);
        return this.handleError(error);
      }),
      finalize(() => {
        if (showLoading) {
          this.loadingService.hide();
        }
      })
    );
  }

  /**
   * Realiza una petición PUT con manejo automático de errores y loading
   */
  protected put<T>(url: string, data: any, showLoading: boolean = true, loadingMessage: string = 'Actualizando...'): Observable<T> {
    const fullUrl = `${this.apiUrl}${url}`;
    console.log('BaseService - PUT - URL completa:', fullUrl);
    
    if (showLoading) {
      this.loadingService.show(loadingMessage);
    }

    return this.http.put<T>(fullUrl, data).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('BaseService - PUT Error:', error);
        console.error('BaseService - PUT Error URL:', fullUrl);
        return this.handleError(error);
      }),
      finalize(() => {
        if (showLoading) {
          this.loadingService.hide();
        }
      })
    );
  }

  /**
   * Realiza una petición PATCH con manejo automático de errores y loading
   */
  protected patch<T>(url: string, data: any, showLoading: boolean = true, loadingMessage: string = 'Actualizando...'): Observable<T> {
    const fullUrl = `${this.apiUrl}${url}`;
    console.log('BaseService - PATCH - URL completa:', fullUrl);
    
    if (showLoading) {
      this.loadingService.show(loadingMessage);
    }

    return this.http.patch<T>(fullUrl, data).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('BaseService - PATCH Error:', error);
        console.error('BaseService - PATCH Error URL:', fullUrl);
        return this.handleError(error);
      }),
      finalize(() => {
        if (showLoading) {
          this.loadingService.hide();
        }
      })
    );
  }

  /**
   * Realiza una petición DELETE con manejo automático de errores y loading
   */
  protected delete<T>(url: string, showLoading: boolean = true, loadingMessage: string = 'Eliminando...'): Observable<T> {
    const fullUrl = `${this.apiUrl}${url}`;
    console.log('BaseService - DELETE - URL completa:', fullUrl);
    
    if (showLoading) {
      this.loadingService.show(loadingMessage);
    }

    return this.http.delete<T>(fullUrl).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('BaseService - DELETE Error:', error);
        console.error('BaseService - DELETE Error URL:', fullUrl);
        return this.handleError(error);
      }),
      finalize(() => {
        if (showLoading) {
          this.loadingService.hide();
        }
      })
    );
  }

  /**
   * Maneja errores de forma centralizada
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    // Solo manejar errores HTTP reales (status >= 400)
    if (error.status >= 400) {
      const errorMessage = this.errorHandler.handleHttpError(error);
      
      if (errorMessage.showToast) {
        this.toastService.error(errorMessage.message, errorMessage.title);
      }

      if (errorMessage.redirectTo) {
        // Implementar redirección si es necesario
      }
    }

    return throwError(() => error);
  }

  /**
   * Muestra mensaje de éxito
   */
  protected showSuccess(message: string, title?: string): void {
    this.toastService.success(message, title);
  }

  /**
   * Muestra mensaje de error
   */
  protected showError(message: string, title?: string): void {
    this.toastService.error(message, title);
  }

  /**
   * Muestra mensaje de advertencia
   */
  protected showWarning(message: string, title?: string): void {
    this.toastService.warning(message, title);
  }

  /**
   * Muestra mensaje informativo
   */
  protected showInfo(message: string, title?: string): void {
    this.toastService.info(message, title);
  }
} 