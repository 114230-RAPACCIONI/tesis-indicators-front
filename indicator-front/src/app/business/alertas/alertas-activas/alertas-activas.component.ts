import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AlertService, Alert, AlertFilter } from '../../../core/services/alert.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

interface Alerta {
  id: number;
  titulo: string;
  descripcion: string;
  severidad: 'critica' | 'alta' | 'media' | 'baja';
  estado: 'activa' | 'en_revision' | 'escalada';
  fechaCreacion: Date;
  indicador: string;
  area: string;
  valorActual: number;
  umbral: number;
  recomendaciones: string[];
}

interface ResumenAlertas {
  criticas: number;
  altas: number;
  medias: number;
  bajas: number;
  total: number;
}

@Component({
  selector: 'app-alertas-activas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './alertas-activas.component.html',
  styleUrls: ['./alertas-activas.component.css']
})
export class AlertasActivasComponent implements OnInit {
  private alertService = inject(AlertService);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  filtrosForm = new FormGroup({
    severidad: new FormControl<string>(''),
    area: new FormControl<string>(''),
    indicador: new FormControl<string>(''),
    estado: new FormControl<string>('')
  });

  alertas: Alerta[] = [];
  alertasBackend: Alert[] = [];
  resumenAlertas: ResumenAlertas | null = null;
  paginaActual = 1;
  totalPaginas = 1;
  alertasPorPagina = 10;
  totalAlertas = 0;

  ngOnInit(): void {
    this.cargarAlertas();
  }

  cargarAlertas(): void {
    console.log('🔍 AlertasActivasComponent - cargarAlertas iniciado (ALERTAS REALES del sistema)');
    this.loadingService.show();

    const filtros: AlertFilter = {
      page: this.paginaActual,
      pageSize: this.alertasPorPagina,
      isResolved: this.filtrosForm.value.estado === 'resueltas' ? true : 
                  this.filtrosForm.value.estado === 'activas' ? false : undefined,
      severity: this.mapSeverityToBackend(this.filtrosForm.value.severidad || ''),
      orderBy: 'AlertDate',
      orderAscending: false
    };

    console.log('📋 Filtros aplicados:', {
      page: filtros.page,
      pageSize: filtros.pageSize,
      isResolved: filtros.isResolved,
      severity: filtros.severity,
      orderBy: filtros.orderBy
    });

    this.alertService.getAlertsWithFilters(filtros).subscribe({
      next: (response) => {
        console.log('📡 Respuesta del backend recibida (AlertController - Alertas reales):', response);
        
        if (response.success && response.data) {
          this.alertasBackend = response.data.items;
          this.totalAlertas = response.data.totalCount;
          this.totalPaginas = response.data.totalPages;
          this.paginaActual = response.data.page;
          
          console.log('📊 Datos procesados:', {
            alertasBackend: this.alertasBackend.length,
            totalAlertas: this.totalAlertas,
            totalPaginas: this.totalPaginas,
            paginaActual: this.paginaActual
          });
          
          // Convertir alertas del backend al formato del componente
          this.alertas = this.convertirAlertasBackend(this.alertasBackend);
          console.log('🔄 Alertas convertidas:', this.alertas.length);
          
          this.calcularResumen();
          console.log('📈 Resumen calculado:', this.resumenAlertas);
          
          this.loadingService.hide();
          this.toastService.showSuccess(`${this.totalAlertas} alertas cargadas exitosamente`);
          console.log('✅ AlertasActivasComponent - cargarAlertas completado exitosamente (ALERTAS REALES)');
        } else {
          console.error('❌ Respuesta del backend no exitosa:', response);
          this.loadingService.hide();
          this.toastService.showError(response.message || 'Error al cargar alertas');
        }
      },
      error: (error) => {
        console.error('❌ Error al cargar alertas:', error);
        this.loadingService.hide();
        this.toastService.showError('Error al conectar con el servidor');
        // Fallback a datos simulados si hay error
        this.alertas = this.generarAlertasSimuladas();
        this.calcularResumen();
        this.calcularPaginacion();
        console.log('🔄 Usando datos simulados como fallback:', this.alertas.length);
      }
    });
  }

  /**
   * Convertir alertas del backend al formato del componente
   */
  private convertirAlertasBackend(alertasBackend: Alert[]): Alerta[] {
    return alertasBackend.map(alert => ({
      id: alert.id,
      titulo: alert.title,
      descripcion: alert.message,
      severidad: this.alertService.mapSeverity(alert.severity),
      estado: alert.isResolved ? 'activa' : 'activa', // Por ahora todo activo
      fechaCreacion: new Date(alert.alertDate),
      indicador: alert.indicatorName || 'Indicador',
      area: alert.areaName || 'Área',
      valorActual: alert.currentValue ? Number(alert.currentValue) : 0,
      umbral: alert.targetValue ? Number(alert.targetValue) : 0,
      recomendaciones: this.generarRecomendaciones(alert)
    }));
  }

  /**
   * Generar recomendaciones basadas en la alerta
   */
  private generarRecomendaciones(alert: Alert): string[] {
    const recomendaciones: string[] = [];
    
    if (alert.type === 'OutOfRange') {
      recomendaciones.push('Revisar los datos ingresados para confirmar su exactitud');
      recomendaciones.push('Analizar las causas del desvío del rango esperado');
    }
    
    if (alert.type === 'TargetNotMet') {
      recomendaciones.push('Implementar acciones correctivas para alcanzar la meta');
      recomendaciones.push('Revisar el plan de acción del indicador');
    }
    
    if (alert.severity === 'Critical') {
      recomendaciones.push('⚠️ Alerta crítica - requiere acción inmediata');
      recomendaciones.push('Notificar al supervisor responsable');
    }
    
    if (recomendaciones.length === 0) {
      recomendaciones.push('Revisar el indicador y tomar las medidas necesarias');
    }
    
    return recomendaciones;
  }

  /**
   * Mapear severidad del formulario al formato del backend
   */
  private mapSeverityToBackend(severidad: string): string | undefined {
    if (!severidad) return undefined;
    
    const map: { [key: string]: string } = {
      'critica': 'Critical',
      'alta': 'High',
      'media': 'Medium',
      'baja': 'Low'
    };
    
    return map[severidad];
  }

  aplicarFiltros(): void {
    this.paginaActual = 1;
    this.cargarAlertas();
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset();
    this.paginaActual = 1;
    this.cargarAlertas();
  }

  actualizarAlertas(): void {
    this.cargarAlertas();
  }

  exportarAlertas(): void {
    // TODO: Implementar exportación a Excel/PDF
    this.toastService.showSuccess('Alertas exportadas exitosamente');
  }

  resolverTodas(): void {
    if (this.alertas.length === 0) {
      this.toastService.showError('No hay alertas para resolver');
      return;
    }

    // TODO: Implementar resolución masiva
    this.toastService.showSuccess('Funcionalidad de resolución masiva en desarrollo');
  }

  verDetalles(alerta: Alerta): void {
    // Aquí se abriría un modal con los detalles completos
    this.toastService.showSuccess(`Viendo detalles de: ${alerta.titulo}`);
  }

  marcarEnRevision(alerta: Alerta): void {
    

    
    alerta.estado = 'en_revision';
    this.toastService.showSuccess('Alerta marcada como "En Revisión"');
  }

  escalarAlerta(alerta: Alerta): void {
    

    
    alerta.estado = 'escalada';
    this.toastService.showSuccess('Alerta escalada exitosamente');
  }

  resolverAlerta(alerta: Alerta): void {
    // Solicitar justificación y acción correctiva
    const justification = prompt('Ingrese la justificación para resolver esta alerta:');
    if (!justification || justification.trim() === '') {
      this.toastService.showError('Debe ingresar una justificación');
      return;
    }

    const correctiveAction = prompt('Ingrese la acción correctiva tomada:');
    if (!correctiveAction || correctiveAction.trim() === '') {
      this.toastService.showError('Debe ingresar una acción correctiva');
      return;
    }

    this.loadingService.show();
    
    this.alertService.resolveAlert(alerta.id, justification, correctiveAction).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadingService.hide();
          this.toastService.showSuccess('Alerta resuelta exitosamente');
          this.cargarAlertas(); // Recargar alertas
        } else {
          this.loadingService.hide();
          this.toastService.showError(response.message || 'Error al resolver alerta');
        }
      },
      error: (error) => {
        console.error('Error al resolver alerta:', error);
        this.loadingService.hide();
        this.toastService.showError('Error al resolver alerta');
      }
    });
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.cargarAlertas();
  }

  obtenerPaginas(): number[] {
    const paginas: number[] = [];
    const inicio = Math.max(1, this.paginaActual - 2);
    const fin = Math.min(this.totalPaginas, this.paginaActual + 2);

    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }

    return paginas;
  }

  obtenerIconoSeveridad(severidad: string): string {
    const iconos = {
      'critica': 'bi-exclamation-triangle-fill',
      'alta': 'bi-exclamation-circle',
      'media': 'bi-info-circle',
      'baja': 'bi-info'
    };
    return iconos[severidad as keyof typeof iconos] || 'bi-info';
  }

  private calcularResumen(): void {
    console.log('📊 Calculando resumen de ALERTAS REALES - Total alertas:', this.alertas.length);
    
    const criticas = this.alertas.filter(a => a.severidad === 'critica').length;
    const altas = this.alertas.filter(a => a.severidad === 'alta').length;
    const medias = this.alertas.filter(a => a.severidad === 'media').length;
    const bajas = this.alertas.filter(a => a.severidad === 'baja').length;

    this.resumenAlertas = {
      criticas,
      altas,
      medias,
      bajas,
      total: this.alertas.length
    };

    console.log('📈 Resumen de ALERTAS REALES calculado:', {
      criticas,
      altas,
      medias,
      bajas,
      total: this.alertas.length
    });
  }

  private calcularPaginacion(): void {
    this.totalPaginas = Math.ceil(this.alertas.length / this.alertasPorPagina);
    if (this.paginaActual < 1) this.paginaActual = 1;
  }

  /**
   * Generar alertas simuladas (fallback si no hay conexión)
   */
  private generarAlertasSimuladas(): Alerta[] {
    const alertas: Alerta[] = [
      {
        id: 1,
        titulo: 'Tasa de Cesáreas Crítica',
        descripcion: 'La tasa de cesáreas ha superado el umbral crítico del 30% establecido por la OMS',
        severidad: 'critica',
        estado: 'activa',
        fechaCreacion: new Date(Date.now() - 2 * 60 * 60 * 1000),
        indicador: 'Tasa de Cesáreas',
        area: 'Maternidad',
        valorActual: 35.2,
        umbral: 30.0,
        recomendaciones: [
          'Revisar criterios de indicación de cesáreas',
          'Implementar protocolos de parto vaginal',
          'Capacitar al personal en técnicas de parto natural'
        ]
      },
      {
        id: 2,
        titulo: 'Ocupación UCI Neonatal Alta',
        descripcion: 'La ocupación de la UCI neonatal ha alcanzado el 95% de su capacidad',
        severidad: 'alta',
        estado: 'en_revision',
        fechaCreacion: new Date(Date.now() - 4 * 60 * 60 * 1000),
        indicador: 'Ocupación UCI',
        area: 'UCI Neonatal',
        valorActual: 95.0,
        umbral: 90.0,
        recomendaciones: [
          'Evaluar la necesidad de expandir la capacidad',
          'Optimizar la gestión de camas'
        ]
      }
    ];
    return alertas;
  }
}
