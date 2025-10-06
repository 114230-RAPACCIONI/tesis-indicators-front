import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  private activeRequests = new Set<string>();

  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Generar ID único para la request
    const requestId = this.generateRequestId();
    
    // Determinar si mostrar loading basado en headers o URL
    const showLoading = this.shouldShowLoading(req);
    
    if (showLoading) {
      const loadingMessage = this.getLoadingMessage(req);
      this.loadingService.showForHttpRequest(requestId, loadingMessage);
      this.activeRequests.add(requestId);
    }

    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        // En caso de error, también ocultamos el loading
        if (showLoading) {
          this.loadingService.hideForHttpRequest(requestId);
          this.activeRequests.delete(requestId);
        }
        return throwError(() => error);
      }),
      finalize(() => {
        // Asegurar que el loading se oculte al finalizar
        if (showLoading && this.activeRequests.has(requestId)) {
          this.loadingService.hideForHttpRequest(requestId);
          this.activeRequests.delete(requestId);
        }
      })
    );
  }

  /**
   * Determina si debe mostrar loading para esta request
   * ESTRATEGIA INTELIGENTE: Solo mostrar loading para operaciones que realmente tardan
   */
  private shouldShowLoading(req: HttpRequest<any>): boolean {
    // No mostrar loading si tiene el header skipLoading
    if (req.headers.has('skipLoading')) {
      return false;
    }

    // No mostrar loading para requests de autenticación
    if (req.url.includes('/auth/') || req.url.includes('/login')) {
      return false;
    }

    // No mostrar loading para requests GET pequeñas (como verificaciones de estado)
    if (req.method === 'GET' && (req.url.includes('/status') || req.url.includes('/health'))) {
      return false;
    }

    // REGLA PRINCIPAL: Solo mostrar loading para operaciones que MODIFICAN datos
    // Estas operaciones suelen tardar más y justifican mostrar loading
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE') {
      return true;
    }

    // Para GET requests, NO mostrar loading automático por defecto
    // Los componentes pueden usar loading manual si realmente lo necesitan
    // Esto evita el "parpadeo" cuando los datos cargan muy rápido
    return false;
  }

  /**
   * Obtiene el mensaje de loading apropiado para la request
   */
  private getLoadingMessage(req: HttpRequest<any>): string {
    const url = req.url.toLowerCase();
    const method = req.method.toUpperCase();

    // Mensajes específicos por endpoint
    if (url.includes('/users')) {
      switch (method) {
        case 'GET': return 'Cargando usuarios...';
        case 'POST': return 'Creando usuario...';
        case 'PUT': return 'Actualizando usuario...';
        case 'DELETE': return 'Eliminando usuario...';
      }
    }

    if (url.includes('/roles')) {
      switch (method) {
        case 'GET': return 'Cargando roles...';
        case 'POST': return 'Creando rol...';
        case 'PUT': return 'Actualizando rol...';
        case 'DELETE': return 'Eliminando rol...';
      }
    }

    if (url.includes('/areas')) {
      switch (method) {
        case 'GET': return 'Cargando áreas...';
        case 'POST': return 'Creando área...';
        case 'PUT': return 'Actualizando área...';
        case 'DELETE': return 'Eliminando área...';
      }
    }

    if (url.includes('/report')) {
      return 'Generando reporte...';
    }

    if (url.includes('/inactive')) {
      return 'Cargando usuarios inactivos...';
    }

    // Mensajes genéricos por método
    switch (method) {
      case 'GET': return 'Cargando datos...';
      case 'POST': return 'Guardando...';
      case 'PUT': return 'Actualizando...';
      case 'DELETE': return 'Eliminando...';
      default: return 'Procesando...';
    }
  }

  /**
   * Genera un ID único para la request
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
