/**
 * Patrones estándar para implementación de LoadingService
 * 
 * IMPORTANTE: Con el interceptor automático, los componentes deben usar
 * el header 'skipLoading' para evitar doble loading
 */

import { HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

/**
 * Headers para saltarse el interceptor automático
 */
export const SKIP_LOADING_HEADERS = new HttpHeaders({
  'skipLoading': 'true'
});

/**
 * Patrón estándar para carga de datos con loading manual
 */
export class LoadingPatterns {
  
  /**
   * Patrón para carga de listas con loading manual
   */
  static loadDataWithManualLoading<T>(
    operation: () => Observable<T>,
    loadingService: LoadingService,
    loadingMessage: string,
    onSuccess: (data: T) => void,
    onError: (error: any) => void
  ): void {
    const operationId = `load_${Date.now()}`;
    loadingService.showOperation(operationId, loadingMessage);
    
    operation().pipe(
      finalize(() => loadingService.hideOperation(operationId))
    ).subscribe({
      next: onSuccess,
      error: onError
    });
  }

  /**
   * Patrón para operaciones de guardado con loading manual
   */
  static saveDataWithManualLoading<T>(
    operation: () => Observable<T>,
    loadingService: LoadingService,
    loadingMessage: string,
    onSuccess: (data: T) => void,
    onError: (error: any) => void
  ): void {
    const operationId = `save_${Date.now()}`;
    loadingService.showOperation(operationId, loadingMessage);
    
    operation().pipe(
      finalize(() => loadingService.hideOperation(operationId))
    ).subscribe({
      next: onSuccess,
      error: onError
    });
  }

  /**
   * Patrón para operaciones de eliminación con loading manual
   */
  static deleteDataWithManualLoading<T>(
    operation: () => Observable<T>,
    loadingService: LoadingService,
    loadingMessage: string,
    onSuccess: (data: T) => void,
    onError: (error: any) => void
  ): void {
    const operationId = `delete_${Date.now()}`;
    loadingService.showOperation(operationId, loadingMessage);
    
    operation().pipe(
      finalize(() => loadingService.hideOperation(operationId))
    ).subscribe({
      next: onSuccess,
      error: onError
    });
  }

  /**
   * Patrón para operaciones de exportación con loading manual
   */
  static exportDataWithManualLoading<T>(
    operation: () => Observable<T>,
    loadingService: LoadingService,
    loadingMessage: string,
    onSuccess: (data: T) => void,
    onError: (error: any) => void
  ): void {
    const operationId = `export_${Date.now()}`;
    loadingService.showOperation(operationId, loadingMessage);
    
    operation().pipe(
      finalize(() => loadingService.hideOperation(operationId))
    ).subscribe({
      next: onSuccess,
      error: onError
    });
  }
}

/**
 * Mensajes estándar para diferentes operaciones
 */
export const LoadingMessages = {
  // Carga de datos
  LOADING_USERS: 'Cargando usuarios...',
  LOADING_ROLES: 'Cargando roles...',
  LOADING_AREAS: 'Cargando áreas...',
  LOADING_INDICATORS: 'Cargando indicadores...',
  LOADING_RECORDS: 'Cargando registros...',
  LOADING_REPORTS: 'Generando reporte...',
  LOADING_ANALYSIS: 'Procesando análisis...',
  
  // Operaciones de guardado
  SAVING_USER: 'Guardando usuario...',
  SAVING_ROLE: 'Guardando rol...',
  SAVING_AREA: 'Guardando área...',
  SAVING_INDICATOR: 'Guardando indicador...',
  SAVING_RECORD: 'Guardando registro...',
  SAVING_CONFIG: 'Guardando configuración...',
  
  // Operaciones de eliminación
  DELETING_USER: 'Eliminando usuario...',
  DELETING_ROLE: 'Eliminando rol...',
  DELETING_AREA: 'Eliminando área...',
  DELETING_INDICATOR: 'Eliminando indicador...',
  DELETING_RECORD: 'Eliminando registro...',
  
  // Operaciones de exportación
  EXPORTING_PDF: 'Generando PDF...',
  EXPORTING_EXCEL: 'Generando Excel...',
  EXPORTING_DATA: 'Exportando datos...',
  
  // Operaciones de análisis
  ANALYZING_TRENDS: 'Analizando tendencias...',
  ANALYZING_COMPARISONS: 'Analizando comparativas...',
  ANALYZING_STATS: 'Calculando estadísticas...',
  GENERATING_KPIS: 'Generando KPIs...'
} as const;
