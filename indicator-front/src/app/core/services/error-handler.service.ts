import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

export interface ErrorMessage {
  title: string;
  message: string;
  type: 'error' | 'warning' | 'info';
  showToast?: boolean;
  redirectTo?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {

  constructor(
    private router: Router
  ) {}

  /**
   * Maneja errores HTTP de forma centralizada
   */
  handleHttpError(error: HttpErrorResponse): ErrorMessage {
    console.error('HTTP Error:', error);

    switch (error.status) {
      case 400:
        return {
          title: 'Error de Validación',
          message: this.getErrorMessage(error) || 'Los datos enviados no son válidos',
          type: 'error',
          showToast: true
        };

      case 401:
        // En lugar de llamar a authService.logout(), manejamos el logout manualmente
        this.handleUnauthorized();
        return {
          title: 'Sesión Expirada',
          message: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente',
          type: 'warning',
          showToast: true,
          redirectTo: '/login'
        };

      case 403:
        return {
          title: 'Acceso Denegado',
          message: 'No tienes permisos para realizar esta acción',
          type: 'error',
          showToast: true
        };

      case 404:
        return {
          title: 'Recurso No Encontrado',
          message: 'El recurso solicitado no existe',
          type: 'error',
          showToast: true
        };

      case 405:
        return {
          title: 'Método No Permitido',
          message: 'El método HTTP no está permitido para este endpoint. Contacta al administrador del sistema.',
          type: 'error',
          showToast: true
        };

      case 409:
        return {
          title: 'Conflicto',
          message: this.getErrorMessage(error) || 'El recurso ya existe',
          type: 'warning',
          showToast: true
        };

      case 422:
        return {
          title: 'Error de Validación',
          message: this.getErrorMessage(error) || 'Los datos enviados no son válidos',
          type: 'error',
          showToast: true
        };

      case 500:
        return {
          title: 'Error del Servidor',
          message: 'Ha ocurrido un error interno. Por favor, intenta más tarde',
          type: 'error',
          showToast: true
        };

      case 503:
        return {
          title: 'Servicio No Disponible',
          message: 'El servicio no está disponible en este momento',
          type: 'error',
          showToast: true
        };

      default:
        return {
          title: 'Error Inesperado',
          message: 'Ha ocurrido un error inesperado. Por favor, intenta nuevamente',
          type: 'error',
          showToast: true
        };
    }
  }

  /**
   * Maneja errores de JavaScript/TypeScript
   */
  handleJavaScriptError(error: Error): ErrorMessage {
    console.error('JavaScript Error:', error);

    return {
      title: 'Error de Aplicación',
      message: 'Ha ocurrido un error en la aplicación. Por favor, recarga la página',
      type: 'error',
      showToast: true
    };
  }

  /**
   * Maneja errores de validación de formularios
   */
  handleValidationError(errors: any): ErrorMessage {
    const errorMessages = Object.values(errors).join(', ');
    
    return {
      title: 'Error de Validación',
      message: errorMessages || 'Por favor, verifica los datos ingresados',
      type: 'error',
      showToast: true
    };
  }

  /**
   * Extrae mensaje de error del response
   */
  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.error?.message) {
      return error.error.message;
    }
    
    if (error.error?.errors && Array.isArray(error.error.errors)) {
      return error.error.errors.join(', ');
    }
    
    if (typeof error.error === 'string') {
      return error.error;
    }
    
    return '';
  }

  /**
   * Maneja errores de red
   */
  handleNetworkError(): ErrorMessage {
    return {
      title: 'Error de Conexión',
      message: 'No se pudo conectar con el servidor. Verifica tu conexión a internet',
      type: 'error',
      showToast: true
    };
  }

  /**
   * Maneja errores de timeout
   */
  handleTimeoutError(): ErrorMessage {
    return {
      title: 'Tiempo de Espera Agotado',
      message: 'La operación tardó demasiado. Por favor, intenta nuevamente',
      type: 'warning',
      showToast: true
    };
  }

  /**
   * Maneja el logout manualmente para evitar dependencia circular
   */
  private handleUnauthorized(): void {
    // Limpiar localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refreshToken');
    
    // Redirigir al login
    this.router.navigate(['/login']);
  }
} 