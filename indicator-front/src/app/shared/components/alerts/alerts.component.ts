import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { AlertService, AlertDto, AlertSeverity } from '../../../core/services/alert.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthorizationService } from '../../../core/services/authorization.service';

@Component({
  selector: 'app-alerts',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './alerts.component.html',
  styleUrls: ['./alerts.component.css']
})
export class AlertsComponent implements OnInit, OnDestroy {
  private readonly alertService = inject(AlertService);
  private readonly toastService = inject(ToastService);
  private readonly authorizationService = inject(AuthorizationService);

  alerts: AlertDto[] = [];
  activeCount = 0;
  totalCount = 0;
  loading = false;
  private subscriptions: Subscription[] = [];
  private refreshInterval?: Subscription;
  private isLoadingAlerts = false; // Flag para evitar múltiples llamadas simultáneas

  ngOnInit(): void {
    this.loadAlerts();
    // Refrescar alertas cada 2 minutos (120 segundos) para reducir carga
    this.refreshInterval = interval(120000).subscribe(() => {
      if (!this.isLoadingAlerts) {
        this.loadAlerts();
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    if (this.refreshInterval) {
      this.refreshInterval.unsubscribe();
    }
  }

  private loadAlerts(): void {
    // Evitar múltiples llamadas simultáneas
    if (this.isLoadingAlerts) {
      return;
    }

    this.isLoadingAlerts = true;
    this.loading = true;
    
    // Obtener área del usuario si no es admin
    const userAreaId = this.authorizationService.isAdmin() 
      ? undefined 
      : this.authorizationService.getUserAreaIds()?.[0];

    this.alertService.getActiveAlerts(userAreaId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Filtrar solo alertas críticas activas (no resueltas)
          const criticalAlerts = response.data
            .filter(alert => !alert.isResolved && alert.severity === AlertSeverity.Critical);
          
          // Ordenar por fecha descendente (más recientes primero)
          this.alerts = criticalAlerts
            .sort((a, b) => new Date(b.alertDate).getTime() - new Date(a.alertDate).getTime())
            .slice(0, 5); // Mostrar solo las 5 más recientes
          
          // Contador solo de alertas críticas
          this.activeCount = criticalAlerts.length;
          this.totalCount = response.data.filter(alert => !alert.isResolved).length;
        } else {
          this.alerts = [];
          this.activeCount = 0;
          this.totalCount = 0;
        }
        this.loading = false;
        this.isLoadingAlerts = false;
      },
      error: (error) => {
        console.error('Error al cargar alertas:', error);
        // Si es rate limit, no mostrar error pero esperar más tiempo
        if (error.status === 429) {
          console.warn('Rate limit alcanzado, esperando antes de reintentar...');
        }
        this.alerts = [];
        this.activeCount = 0;
        this.totalCount = 0;
        this.loading = false;
        this.isLoadingAlerts = false;
      }
    });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Hace unos minutos';
    } else if (diffInHours < 24) {
      return `Hace ${Math.floor(diffInHours)} horas`;
    } else {
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }

  getSeverityClass(severity: AlertSeverity): string {
    switch (severity) {
      case AlertSeverity.Critical: return 'badge-danger';
      case AlertSeverity.High: return 'badge-warning';
      case AlertSeverity.Medium: return 'badge-info';
      case AlertSeverity.Low: return 'badge-secondary';
      default: return 'badge-secondary';
    }
  }

  getSeverityDisplayName(severity: AlertSeverity): string {
    switch (severity) {
      case AlertSeverity.Critical: return 'Crítica';
      case AlertSeverity.High: return 'Alta';
      case AlertSeverity.Medium: return 'Media';
      case AlertSeverity.Low: return 'Baja';
      default: return severity;
    }
  }

  getTypeClass(type: string): string {
    switch (type) {
      case 'OutOfRange': return 'text-danger';
      case 'NotRecorded': return 'text-warning';
      case 'NegativeTrend': return 'text-danger';
      case 'TargetNotMet': return 'text-warning';
      case 'AnomalyDetected': return 'text-info';
      default: return 'text-muted';
    }
  }

  getTypeDisplayName(type: string): string {
    switch (type) {
      case 'OutOfRange': return 'Fuera de Rango';
      case 'NotRecorded': return 'No Registrado';
      case 'NegativeTrend': return 'Tendencia Negativa';
      case 'TargetNotMet': return 'Meta No Alcanzada';
      case 'AnomalyDetected': return 'Anomalía Detectada';
      default: return type;
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'OutOfRange': return 'bi-exclamation-triangle-fill';
      case 'NotRecorded': return 'bi-x-circle-fill';
      case 'NegativeTrend': return 'bi-arrow-down-circle-fill';
      case 'TargetNotMet': return 'bi-x-octagon-fill';
      case 'AnomalyDetected': return 'bi-shield-exclamation-fill';
      default: return 'bi-bell-fill';
    }
  }

  refreshAlerts(): void {
    // Forzar recarga ignorando el flag
    this.isLoadingAlerts = false;
    this.loadAlerts();
  }
}
