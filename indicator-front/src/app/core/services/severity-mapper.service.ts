import { Injectable } from '@angular/core';
import { AlertSeverity } from './alert.service';

@Injectable({
  providedIn: 'root'
})
export class SeverityMapperService {
  
  /**
   * Mapear severidad del backend al formato del frontend
   */
  mapFromBackend(backendSeverity: AlertSeverity): string {
    const map: Record<AlertSeverity, string> = {
      [AlertSeverity.Critical]: 'critica',
      [AlertSeverity.High]: 'alta',
      [AlertSeverity.Medium]: 'media',
      [AlertSeverity.Low]: 'baja'
    };
    return map[backendSeverity] || 'baja';
  }

  /**
   * Mapear severidad del frontend al formato del backend
   */
  mapToBackend(frontendSeverity: string): AlertSeverity | undefined {
    if (!frontendSeverity) return undefined;

    const map: Record<string, AlertSeverity> = {
      'critica': AlertSeverity.Critical,
      'alta': AlertSeverity.High,
      'media': AlertSeverity.Medium,
      'baja': AlertSeverity.Low
    };
    return map[frontendSeverity.toLowerCase()];
  }

  /**
   * Obtener clase CSS para la severidad
   */
  getSeverityClass(severity: string): string {
    const map: Record<string, string> = {
      'critica': 'text-danger',
      'alta': 'text-warning',
      'media': 'text-info',
      'baja': 'text-secondary'
    };
    return map[severity] || 'text-secondary';
  }

  /**
   * Obtener clase CSS para el badge de severidad
   */
  getBadgeClass(severity: string): string {
    const map: Record<string, string> = {
      'critica': 'critica',
      'alta': 'alta',
      'media': 'media',
      'baja': 'baja'
    };
    return map[severity] || 'baja';
  }

  /**
   * Obtener icono para la severidad
   */
  getSeverityIcon(severity: string): string {
    const map: Record<string, string> = {
      'critica': 'bi-exclamation-triangle-fill',
      'alta': 'bi-exclamation-circle',
      'media': 'bi-info-circle',
      'baja': 'bi-info'
    };
    return map[severity] || 'bi-info';
  }

  /**
   * Obtener color para la severidad
   */
  getSeverityColor(severity: string): string {
    const map: Record<string, string> = {
      'critica': '#dc3545',
      'alta': '#fd7e14',
      'media': '#ffc107',
      'baja': '#17a2b8'
    };
    return map[severity] || '#17a2b8';
  }

  /**
   * Obtener color de fondo para la severidad
   */
  getSeverityBgColor(severity: string): string {
    const map: Record<string, string> = {
      'critica': 'bg-danger',
      'alta': 'bg-warning',
      'media': 'bg-info',
      'baja': 'bg-primary'
    };
    return map[severity] || 'bg-primary';
  }

  /**
   * Obtener todas las severidades disponibles
   */
  getAllSeverities(): Array<{value: string, label: string, backendValue: AlertSeverity}> {
    return [
      { value: 'critica', label: 'Crítica', backendValue: AlertSeverity.Critical },
      { value: 'alta', label: 'Alta', backendValue: AlertSeverity.High },
      { value: 'media', label: 'Media', backendValue: AlertSeverity.Medium },
      { value: 'baja', label: 'Baja', backendValue: AlertSeverity.Low }
    ];
  }
}
