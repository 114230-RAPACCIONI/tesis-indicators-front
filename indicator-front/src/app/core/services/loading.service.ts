import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

export interface LoadingState {
  isLoading: boolean;
  message: string;
  requestId?: string;
  operationCount: number;
}

export interface LoadingOperation {
  id: string;
  message: string;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<LoadingState>({
    isLoading: false,
    message: '',
    operationCount: 0
  });

  private activeOperations = new Map<string, LoadingOperation>();

  loading$ = this.loadingSubject.asObservable();

  get isLoading(): boolean {
    return this.loadingSubject.value.isLoading;
  }

  get currentMessage(): string {
    return this.loadingSubject.value.message;
  }

  get operationCount(): number {
    return this.loadingSubject.value.operationCount;
  }

  get activeOperationsList(): LoadingOperation[] {
    return Array.from(this.activeOperations.values());
  }

  /**
   * Muestra el loading global (método legacy - mantiene compatibilidad)
   */
  show(message?: string, requestId?: string): void {
    const operationId = requestId || `legacy_${Date.now()}`;
    this.showOperation(operationId, message || 'Cargando...');
  }

  /**
   * Oculta el loading global (método legacy - mantiene compatibilidad)
   */
  hide(): void {
    // Si hay operaciones activas, ocultar la más antigua
    if (this.activeOperations.size > 0) {
      const oldestOperation = Array.from(this.activeOperations.values())
        .sort((a, b) => a.timestamp - b.timestamp)[0];
      this.hideOperation(oldestOperation.id);
    }
  }

  /**
   * Muestra una operación de loading específica
   */
  showOperation(operationId: string, message: string): void {
    const operation: LoadingOperation = {
      id: operationId,
      message,
      timestamp: Date.now()
    };

    this.activeOperations.set(operationId, operation);
    this.updateLoadingState();
  }

  /**
   * Oculta una operación de loading específica
   */
  hideOperation(operationId: string): void {
    this.activeOperations.delete(operationId);
    this.updateLoadingState();
  }

  /**
   * Actualiza el estado del loading basado en las operaciones activas
   */
  private updateLoadingState(): void {
    const operationCount = this.activeOperations.size;
    const isLoading = operationCount > 0;
    
    let message = '';
    if (operationCount > 0) {
      if (operationCount === 1) {
        message = Array.from(this.activeOperations.values())[0].message;
      } else {
        message = `${operationCount} operaciones en progreso...`;
      }
    }

    this.loadingSubject.next({
      isLoading,
      message,
      operationCount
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
    const operationId = `timeout_${Date.now()}`;
    this.showOperation(operationId, message);
    
    setTimeout(() => {
      this.hideOperation(operationId);
    }, timeout);
  }

  /**
   * Limpia todas las operaciones activas
   */
  clearAll(): void {
    this.activeOperations.clear();
    this.updateLoadingState();
  }

  /**
   * Muestra loading para operaciones HTTP con ID único
   */
  showForHttpRequest(requestId: string, message: string): void {
    this.showOperation(`http_${requestId}`, message);
  }

  /**
   * Oculta loading para operaciones HTTP
   */
  hideForHttpRequest(requestId: string): void {
    this.hideOperation(`http_${requestId}`);
  }

  /**
   * Crea un wrapper para operaciones asíncronas con loading automático
   */
  wrapAsyncOperation<T>(
    operation: () => Promise<T> | Observable<T>,
    message: string,
    operationId?: string
  ): Promise<T> | Observable<T> {
    const id = operationId || `async_${Date.now()}`;
    this.showOperation(id, message);

    const result = operation();
    
    if (result instanceof Promise) {
      return result.finally(() => this.hideOperation(id)) as Promise<T>;
    } else {
      // Observable
      return result.pipe(
        finalize(() => this.hideOperation(id))
      );
    }
  }
} 