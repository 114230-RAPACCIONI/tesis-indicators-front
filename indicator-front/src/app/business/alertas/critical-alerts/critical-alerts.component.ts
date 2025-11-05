import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AlertService, AlertDto, AlertSeverity } from '../../../core/services/alert.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { SeverityMapperService } from '../../../core/services/severity-mapper.service';
import { interval, Subscription } from 'rxjs';

@Component({
  selector: 'app-critical-alerts',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './critical-alerts.component.html',
  styleUrls: ['./critical-alerts.component.css']
})
export class CriticalAlertsComponent implements OnInit, OnDestroy {
  private alertService = inject(AlertService);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private severityMapper = inject(SeverityMapperService);

  criticalAlerts: AlertDto[] = [];
  loading = false;
  autoRefreshEnabled = true;
  autoRefreshInterval = 30; // segundos
  private autoRefreshSubscription?: Subscription;

  ngOnInit(): void {
    this.loadCriticalAlerts();
    this.startAutoRefresh();
  }

  ngOnDestroy(): void {
    this.stopAutoRefresh();
  }

  loadCriticalAlerts(): void {
    this.loading = true;
    
    this.alertService.getAlertsBySeverity(AlertSeverity.Critical).subscribe({
      next: (response) => {
        this.loading = false;
        
        if (response.success && response.data) {
          this.criticalAlerts = response.data;
          
          if (this.criticalAlerts.length > 0) {
            this.toastService.showError(`⚠️ ${this.criticalAlerts.length} alertas críticas detectadas`);
          } else {
            this.toastService.showSuccess('No hay alertas críticas en este momento');
          }
        } else {
          this.criticalAlerts = [];
          this.toastService.showError(response.message || 'Error al cargar alertas críticas');
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al cargar alertas críticas:', error);
        this.toastService.showError('Error al conectar con el servidor');
      }
    });
  }

  startAutoRefresh(): void {
    if (this.autoRefreshEnabled) {
      this.stopAutoRefresh(); // Asegurar que no haya suscripciones duplicadas
      
      this.autoRefreshSubscription = interval(this.autoRefreshInterval * 1000).subscribe(() => {
        this.loadCriticalAlerts();
      });
    }
  }

  stopAutoRefresh(): void {
    if (this.autoRefreshSubscription) {
      this.autoRefreshSubscription.unsubscribe();
      this.autoRefreshSubscription = undefined;
    }
  }

  toggleAutoRefresh(): void {
    this.autoRefreshEnabled = !this.autoRefreshEnabled;
    
    if (this.autoRefreshEnabled) {
      this.startAutoRefresh();
      this.toastService.showSuccess(`Auto-refresh activado cada ${this.autoRefreshInterval} segundos`);
    } else {
      this.stopAutoRefresh();
      this.toastService.showSuccess('Auto-refresh desactivado');
    }
  }

  refreshNow(): void {
    this.loadCriticalAlerts();
  }

  getSeverityClass(severity: string): string {
    return this.severityMapper.getBadgeClass(severity);
  }

  getSeverityIcon(severity: string): string {
    return this.severityMapper.getSeverityIcon(severity);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

