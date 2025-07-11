import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface LoadingState {
  isLoading: boolean;
  message: string;
  requestId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<LoadingState>({
    isLoading: false,
    message: ''
  });

  loading$ = this.loadingSubject.asObservable();

  get isLoading(): boolean {
    return this.loadingSubject.value.isLoading;
  }

  get currentMessage(): string {
    return this.loadingSubject.value.message;
  }

  /**
   * Muestra el loading global
   */
  show(message?: string, requestId?: string): void {
    this.loadingSubject.next({
      isLoading: true,
      message: message || 'Cargando...',
      requestId
    });
  }

  /**
   * Oculta el loading global
   */
  hide(): void {
    this.loadingSubject.next({
      isLoading: false,
      message: ''
    });
  }

  /**
   * Muestra loading con mensaje específico
   */
  showWithMessage(message: string): void {
    this.show(message);
  }

  /**
   * Muestra loading para operaciones específicas
   */
  showForOperation(operation: string): void {
    const messages = {
      'save': 'Guardando...',
      'delete': 'Eliminando...',
      'load': 'Cargando datos...',
      'search': 'Buscando...',
      'export': 'Exportando...',
      'import': 'Importando...',
      'upload': 'Subiendo archivo...',
      'download': 'Descargando...'
    };

    this.show(messages[operation as keyof typeof messages] || 'Procesando...');
  }

  /**
   * Muestra loading con timeout automático
   */
  showWithTimeout(message: string, timeout: number = 10000): void {
    this.show(message);
    
    setTimeout(() => {
      if (this.isLoading) {
        this.hide();
      }
    }, timeout);
  }
} 