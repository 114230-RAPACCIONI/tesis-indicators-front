import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertService, AlertDto, AlertType } from '../../../core/services/alert.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-alertas-generadas',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, LoadingSkeletonComponent, LoadingSpinnerComponent],
  templateUrl: './alertas-generadas.component.html',
  styleUrls: ['./alertas-generadas.component.css']
})
export class AlertasGeneradasComponent implements OnInit, OnDestroy {
  private alertService = inject(AlertService);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private destroy$ = new Subject<void>();

  alertasGeneradas: AlertDto[] = [];
  alertasFiltradas: AlertDto[] = [];
  horasFiltro = 24;
  autoRefresh = false;
  autoRefreshInterval = 30000; // 30 segundos
  isLoading = false;

  // Filtros
  tipoFiltro: string = '';
  severidadFiltro: string = '';
  busquedaTexto: string = '';

  // Tipos de alerta generados automáticamente
  tiposAlertaAuto: Array<{value: AlertType, label: string}> = [
    { value: AlertType.AnomalyDetected, label: 'Anomalía Detectada' },
    { value: AlertType.OutOfRange, label: 'Fuera de Rango' },
    { value: AlertType.NegativeTrend, label: 'Tendencia Negativa' },
    { value: AlertType.TargetNotMet, label: 'Meta No Alcanzada' },
    { value: AlertType.NotRecorded, label: 'No Registrado' }
  ];

  // Opciones de horas
  opcionesHoras = [
    { value: 1, label: 'Última hora' },
    { value: 6, label: 'Últimas 6 horas' },
    { value: 12, label: 'Últimas 12 horas' },
    { value: 24, label: 'Últimas 24 horas' },
    { value: 48, label: 'Últimas 48 horas' },
    { value: 72, label: 'Últimas 72 horas' }
  ];

  // Opciones de severidad
  opcionesSeveridad = [
    { value: '', label: 'Todas' },
    { value: 'Critical', label: 'Crítica' },
    { value: 'High', label: 'Alta' },
    { value: 'Medium', label: 'Media' },
    { value: 'Low', label: 'Baja' }
  ];

  ngOnInit(): void {
    this.cargarAlertasGeneradas();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarAlertasGeneradas(): void {
    this.isLoading = true;
    this.loadingService.show('Cargando alertas generadas automáticamente...');

    this.alertService.getRecentAlerts(this.horasFiltro).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response.success && response.data) {
          // Filtrar solo alertas generadas automáticamente (tipos específicos)
          this.alertasGeneradas = response.data.filter((alert: AlertDto) => 
            this.tiposAlertaAuto.some(tipo => tipo.value === alert.type)
          );
          this.aplicarFiltros();
          this.toastService.showSuccess(`${this.alertasGeneradas.length} alertas generadas automáticamente encontradas`);
        } else {
          this.alertasGeneradas = [];
          this.alertasFiltradas = [];
        }
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.isLoading = false;
        this.toastService.showError('Error al cargar alertas generadas automáticamente');
        this.loadingService.hide();
      }
    });
  }

  aplicarFiltros(): void {
    let filtradas = [...this.alertasGeneradas];

    // Filtro por tipo
    if (this.tipoFiltro) {
      filtradas = filtradas.filter(alert => alert.type === this.tipoFiltro);
    }

    // Filtro por severidad
    if (this.severidadFiltro) {
      filtradas = filtradas.filter(alert => alert.severity === this.severidadFiltro);
    }

    // Filtro por búsqueda de texto
    if (this.busquedaTexto && this.busquedaTexto.trim() !== '') {
      const texto = this.busquedaTexto.toLowerCase();
      filtradas = filtradas.filter(alert => 
        alert.title?.toLowerCase().includes(texto) ||
        alert.message?.toLowerCase().includes(texto) ||
        alert.indicatorName?.toLowerCase().includes(texto) ||
        alert.areaName?.toLowerCase().includes(texto)
      );
    }

    this.alertasFiltradas = filtradas;
  }

  cambiarHorasFiltro(): void {
    this.cargarAlertasGeneradas();
  }

  toggleAutoRefresh(): void {
    this.autoRefresh = !this.autoRefresh;
    
    if (this.autoRefresh) {
      // Iniciar auto-refresh
      interval(this.autoRefreshInterval)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.cargarAlertasGeneradas();
        });
    } else {
      // Detener auto-refresh
      this.destroy$.next();
    }
  }

  limpiarFiltros(): void {
    this.tipoFiltro = '';
    this.severidadFiltro = '';
    this.busquedaTexto = '';
    this.aplicarFiltros();
  }

  getTipoAlertaLabel(tipo: AlertType): string {
    const tipoAlerta = this.tiposAlertaAuto.find(t => t.value === tipo);
    return tipoAlerta?.label || tipo;
  }

  getSeverityClass(severity: string): string {
    const classes: Record<string, string> = {
      'Critical': 'badge bg-danger',
      'High': 'badge bg-warning',
      'Medium': 'badge bg-info',
      'Low': 'badge bg-secondary'
    };
    return classes[severity] || 'badge bg-secondary';
  }

  getSeverityLabel(severity: string): string {
    const labels: Record<string, string> = {
      'Critical': 'Crítica',
      'High': 'Alta',
      'Medium': 'Media',
      'Low': 'Baja'
    };
    return labels[severity] || severity;
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getCriticasCount(): number {
    return this.alertasFiltradas.filter(a => a.severity === 'Critical').length;
  }

  getAltasCount(): number {
    return this.alertasFiltradas.filter(a => a.severity === 'High').length;
  }
}

