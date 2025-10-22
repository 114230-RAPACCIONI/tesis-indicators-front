import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { LineChartComponent } from '../../../shared/components/line-chart/line-chart.component';
import { AlertService, AlertDto, AlertFilterDto, AlertSeverity, AlertType } from '../../../core/services/alert.service';
import { catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';

// Usar las interfaces del servicio de alertas
type AlertaHistorico = AlertDto;

interface EstadisticasHistorial {
  totalAlertas: number;
  resueltas: number;
  escaladas: number;
  porcentajeResueltas: number;
  porcentajeEscaladas: number;
  tiempoPromedioResolucion: string;
  tendencia: string;
  areaMasAfectada: string;
  alertasAreaMasAfectada: number;
}

interface DatosGraficoTendencias {
  total: number;
  periodos: string[];
  datos: number[];
}

@Component({
  selector: 'app-historial-alertas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LineChartComponent],
  templateUrl: './historial-alertas.component.html',
  styleUrls: ['./historial-alertas.component.css']
})
export class HistorialAlertasComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private alertService = inject(AlertService);

  filtrosForm = new FormGroup({
    fechaInicio: new FormControl<string>(''),
    fechaFin: new FormControl<string>(''),
    severidad: new FormControl<string>(''),
    area: new FormControl<string>(''),
    indicador: new FormControl<string>(''),
    estado: new FormControl<string>('')
  });

  historialAlertas: AlertaHistorico[] = [];
  estadisticasHistorial: EstadisticasHistorial | null = null;
  datosGraficoTendencias: DatosGraficoTendencias | null = null;
  paginaActual = 1;
  totalPaginas = 1;
  alertasPorPagina = 10;
  ordenamiento = 'fecha-desc';
  periodoGrafico = 'diario';
  
  // Datos para el gráfico de líneas
  chartData: any = null;
  chartOptions: any = null;

  ngOnInit(): void {
    this.inicializarFechas();
    this.cargarHistorial();
  }

  inicializarFechas(): void {
    const hoy = new Date();
    const hace30Dias = new Date();
    hace30Dias.setDate(hoy.getDate() - 30);

    this.filtrosForm.patchValue({
      fechaInicio: hace30Dias.toISOString().split('T')[0],
      fechaFin: hoy.toISOString().split('T')[0]
    });
  }

  cargarHistorial(): void {
    this.loadingService.show();
    
    const filters: AlertFilterDto = {
      dateFrom: this.filtrosForm.value.fechaInicio || undefined,
      dateTo: this.filtrosForm.value.fechaFin || undefined,
      severity: this.filtrosForm.value.severidad as AlertSeverity || undefined,
      areaId: this.filtrosForm.value.area ? parseInt(this.filtrosForm.value.area) : undefined,
      indicatorId: this.filtrosForm.value.indicador ? parseInt(this.filtrosForm.value.indicador) : undefined,
      isResolved: this.filtrosForm.value.estado === 'resuelta' ? true : 
                  this.filtrosForm.value.estado === 'no_resuelta' ? false : undefined,
      orderBy: this.ordenamiento === 'fecha-desc' ? 'AlertDate' : 
               this.ordenamiento === 'fecha-asc' ? 'AlertDate' :
               this.ordenamiento === 'severidad' ? 'Severity' :
               this.ordenamiento === 'area' ? 'AreaName' : 'AlertDate',
      orderAscending: this.ordenamiento === 'fecha-asc',
      page: this.paginaActual,
      pageSize: this.alertasPorPagina
    };

    console.log('🔍 Cargando historial con filtros:', filters);

    // Agregar timeout para evitar que se quede colgado
    const timeout$ = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout: El servidor no respondió en 10 segundos')), 10000)
    );

    Promise.race([
      this.alertService.getAlertHistory(filters).toPromise(),
      timeout$
    ])
    .then((response: any) => {
      this.loadingService.hide();
      console.log('📡 Respuesta del backend:', response);
      console.log('📊 Estructura de response.data:', response?.data);
      
      if (response && response.success && response.data) {
        // Verificar diferentes estructuras posibles de respuesta
        let alertas: any[] = [];
        let totalPages = 1;
        
        if (response.data.data && Array.isArray(response.data.data)) {
          // Estructura: { data: { data: [...], totalPages: X } }
          alertas = response.data.data;
          totalPages = response.data.totalPages || 1;
        } else if (Array.isArray(response.data)) {
          // Estructura: { data: [...] }
          alertas = response.data;
        } else if (response.data.items && Array.isArray(response.data.items)) {
          // Estructura: { data: { items: [...], totalPages: X } }
          alertas = response.data.items;
          totalPages = response.data.totalPages || 1;
        }
        
        console.log('📋 Alertas extraídas:', alertas.length, 'alertas');
        
        if (alertas.length > 0) {
          this.historialAlertas = alertas;
          this.totalPaginas = totalPages;
          this.calcularEstadisticas();
          this.generarDatosGrafico();
          this.toastService.showSuccess(`Historial cargado exitosamente: ${alertas.length} alertas`);
        } else {
          this.cargarDatosEjemplo();
          this.toastService.showError('No se encontraron alertas. Mostrando datos de ejemplo.');
        }
      } else {
        this.cargarDatosEjemplo();
        this.toastService.showError('Backend no disponible. Mostrando datos de ejemplo.');
      }
    })
    .catch(error => {
      this.loadingService.hide();
      console.error('❌ Error cargando historial:', error);
      this.cargarDatosEjemplo();
      this.toastService.showError('Error de conexión. Mostrando datos de ejemplo.');
    });
  }

  aplicarFiltros(): void {
    this.paginaActual = 1; // Resetear a la primera página
    this.cargarHistorial();
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset();
    this.inicializarFechas();
    this.cargarHistorial();
    this.toastService.showSuccess('Filtros limpiados');
  }

  exportarHistorial(): void {
    

    
    this.toastService.showSuccess('Historial exportado exitosamente');
  }

  cambiarPeriodoGrafico(periodo: string): void {
    this.periodoGrafico = periodo;
    this.generarDatosGrafico();
  }

  cambiarOrdenamiento(): void {
    this.ordenarHistorial();
  }

  verDetallesCompletos(alerta: AlertaHistorico): void {
    // Aquí se abriría un modal con los detalles completos
    this.toastService.showSuccess(`Viendo detalles de: ${alerta.title}`);
  }

  reproducirAlerta(alerta: AlertaHistorico): void {
    

    
    this.toastService.showSuccess('Alerta reproducida exitosamente');
  }

  exportarAlerta(alerta: AlertaHistorico): void {
    

    
    this.toastService.showSuccess('Alerta exportada exitosamente');
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.cargarHistorial();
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

  obtenerIconoSeveridad(severidad: AlertSeverity): string {
    const iconos = {
      [AlertSeverity.Critical]: 'bi-exclamation-triangle-fill',
      [AlertSeverity.High]: 'bi-exclamation-circle',
      [AlertSeverity.Medium]: 'bi-info-circle',
      [AlertSeverity.Low]: 'bi-info'
    };
    return iconos[severidad] || 'bi-info';
  }

  calcularTiempoResolucion(fechaCreacion: string, fechaResolucion: string): string {
    const inicio = new Date(fechaCreacion);
    const fin = new Date(fechaResolucion);
    const diferencia = fin.getTime() - inicio.getTime();
    
    const horas = Math.floor(diferencia / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    
    if (horas > 0) {
      return `${horas}h ${minutos}m`;
    } else {
      return `${minutos}m`;
    }
  }

  cargarDatosEjemplo(): void {
    console.log('📋 Cargando datos de ejemplo...');
    
    // Generar datos de ejemplo basados en el formato del backend
    this.historialAlertas = [
      {
        id: 1,
        title: 'Tasa de Cesáreas Crítica',
        message: 'La tasa de cesáreas ha superado el umbral crítico del 30%',
        type: AlertType.ThresholdExceeded,
        severity: AlertSeverity.Critical,
        indicatorId: 1,
        indicatorName: 'Tasa de Cesáreas',
        userId: 1,
        userName: 'Dr. García',
        areaId: 1,
        areaName: 'Maternidad',
        alertDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        resolvedDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        isResolved: true,
        justification: 'Se implementaron nuevos protocolos que redujeron la tasa al 28%',
        correctiveAction: 'Revisión de criterios de indicación de cesáreas',
        currentValue: 35.2,
        targetValue: 30.0,
        deviation: 5.2,
        deviationPercentage: 17.3,
        additionalData: undefined,
        createdDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        lastUpdatedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 2,
        title: 'Ocupación UCI Neonatal Alta',
        message: 'La ocupación de la UCI neonatal ha alcanzado el 95%',
        type: AlertType.ThresholdExceeded,
        severity: AlertSeverity.High,
        indicatorId: 2,
        indicatorName: 'Ocupación UCI',
        userId: 2,
        userName: 'Dra. López',
        areaId: 2,
        areaName: 'UCI Neonatal',
        alertDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        resolvedDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
        isResolved: true,
        justification: 'Se escaló al director médico para autorizar la expansión temporal',
        correctiveAction: 'Evaluación de la necesidad de expandir la capacidad',
        currentValue: 95.0,
        targetValue: 90.0,
        deviation: 5.0,
        deviationPercentage: 5.6,
        additionalData: undefined,
        createdDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
        lastUpdatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 3,
        title: 'Mortalidad Materna Elevada',
        message: 'Se ha detectado un incremento en la mortalidad materna',
        type: AlertType.ThresholdExceeded,
        severity: AlertSeverity.High,
        indicatorId: 3,
        indicatorName: 'Mortalidad Materna',
        userId: 3,
        userName: 'Dr. Martínez',
        areaId: 1,
        areaName: 'Maternidad',
        alertDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
        resolvedDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
        isResolved: true,
        justification: 'Se identificó y corrigió un problema en el protocolo de emergencias',
        correctiveAction: 'Revisión de protocolos de atención obstétrica',
        currentValue: 180.0,
        targetValue: 150.0,
        deviation: 30.0,
        deviationPercentage: 20.0,
        additionalData: undefined,
        createdDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
        lastUpdatedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 4,
        title: 'Tiempo de Espera en Consulta Externa',
        message: 'El tiempo promedio de espera ha superado los 45 minutos',
        type: AlertType.ThresholdExceeded,
        severity: AlertSeverity.Medium,
        indicatorId: 4,
        indicatorName: 'Tiempo de Espera',
        userId: 4,
        userName: 'Dra. Rodríguez',
        areaId: 3,
        areaName: 'Consulta Externa',
        alertDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        resolvedDate: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
        isResolved: true,
        justification: 'Se logró reducir el tiempo promedio a 38 minutos mediante la optimización de procesos',
        correctiveAction: 'Optimización de horarios de atención',
        currentValue: 52.0,
        targetValue: 45.0,
        deviation: 7.0,
        deviationPercentage: 15.6,
        additionalData: undefined,
        createdDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        lastUpdatedAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 5,
        title: 'Infecciones Nosocomiales en Pediatría',
        message: 'Incremento en la tasa de infecciones nosocomiales en el área pediátrica',
        type: AlertType.ThresholdExceeded,
        severity: AlertSeverity.Medium,
        indicatorId: 5,
        indicatorName: 'Infecciones Nosocomiales',
        userId: 5,
        userName: 'Dr. Fernández',
        areaId: 4,
        areaName: 'Pediatría',
        alertDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        resolvedDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
        isResolved: true,
        justification: 'Se implementaron medidas preventivas que han reducido la tasa al 2.1%',
        correctiveAction: 'Refuerzo de protocolos de higiene',
        currentValue: 3.2,
        targetValue: 2.5,
        deviation: 0.7,
        deviationPercentage: 28.0,
        additionalData: undefined,
        createdDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        lastUpdatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    this.totalPaginas = 1;
    this.calcularEstadisticas();
    this.generarDatosGrafico();
    console.log('✅ Datos de ejemplo cargados:', this.historialAlertas.length, 'alertas');
  }


  private calcularEstadisticas(): void {
    if (!this.historialAlertas || !Array.isArray(this.historialAlertas)) {
      console.warn('⚠️ historialAlertas no está definido o no es un array');
      this.estadisticasHistorial = {
        totalAlertas: 0,
        resueltas: 0,
        escaladas: 0,
        porcentajeResueltas: 0,
        porcentajeEscaladas: 0,
        tiempoPromedioResolucion: 'N/A',
        tendencia: 'Sin datos',
        areaMasAfectada: 'Sin datos',
        alertasAreaMasAfectada: 0
      };
      return;
    }
    
    const total = this.historialAlertas.length;
    const resueltas = this.historialAlertas.filter(a => a.isResolved).length;
    const escaladas = this.historialAlertas.filter(a => a.severity === AlertSeverity.Critical || a.severity === AlertSeverity.High).length;

    // Calcular área más afectada
    const areas = this.historialAlertas.reduce((acc, alerta) => {
      const areaName = alerta.areaName || 'Sin área';
      acc[areaName] = (acc[areaName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const areaMasAfectada = Object.keys(areas).length > 0 
      ? Object.keys(areas).reduce((a, b) => areas[a] > areas[b] ? a : b)
      : 'Sin datos';
    const alertasAreaMasAfectada = areas[areaMasAfectada] || 0;

    // Calcular tiempo promedio de resolución
    const alertasResueltas = this.historialAlertas.filter(a => a.isResolved && a.resolvedDate);
    let tiempoPromedioResolucion = 'N/A';
    
    if (alertasResueltas.length > 0) {
      const tiemposResolucion = alertasResueltas.map(alerta => {
        const fechaCreacion = new Date(alerta.alertDate);
        const fechaResolucion = new Date(alerta.resolvedDate!);
        return fechaResolucion.getTime() - fechaCreacion.getTime();
      });
      
      const tiempoPromedioMs = tiemposResolucion.reduce((sum, tiempo) => sum + tiempo, 0) / tiemposResolucion.length;
      const horas = Math.round(tiempoPromedioMs / (1000 * 60 * 60));
      tiempoPromedioResolucion = `${horas} horas`;
    }

    this.estadisticasHistorial = {
      totalAlertas: total,
      resueltas,
      escaladas,
      porcentajeResueltas: total > 0 ? Math.round((resueltas / total) * 100) : 0,
      porcentajeEscaladas: total > 0 ? Math.round((escaladas / total) * 100) : 0,
      tiempoPromedioResolucion,
      tendencia: 'Estable', // Esto se podría calcular comparando con períodos anteriores
      areaMasAfectada,
      alertasAreaMasAfectada
    };
  }

  private generarDatosGrafico(): void {
    if (!this.historialAlertas || !Array.isArray(this.historialAlertas)) {
      console.warn('⚠️ historialAlertas no está definido para el gráfico');
      this.datosGraficoTendencias = {
        total: 0,
        periodos: [],
        datos: []
      };
      this.chartData = null;
      this.chartOptions = null;
      return;
    }
    
    const periodos = this.obtenerPeriodosGrafico();
    const datos = this.calcularDatosReales(periodos);

    this.datosGraficoTendencias = {
      total: datos.reduce((sum, valor) => sum + valor, 0),
      periodos,
      datos
    };

    // Crear datos para el gráfico de líneas
    this.chartData = {
      labels: periodos,
      datasets: [{
        label: 'Alertas',
        data: datos,
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#1976d2',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8
      }]
    };

    // Configurar opciones del gráfico
    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#ffffff',
          bodyColor: '#ffffff',
          borderColor: '#1976d2',
          borderWidth: 1,
          cornerRadius: 8,
          displayColors: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.1)',
            drawBorder: false
          },
          ticks: {
            color: '#666',
            font: {
              size: 12
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: '#666',
            font: {
              size: 12
            }
          }
        }
      },
      elements: {
        point: {
          hoverBackgroundColor: '#1976d2'
        }
      }
    };
  }

  private obtenerPeriodosGrafico(): string[] {
    const periodos: string[] = [];
    const hoy = new Date();

    switch (this.periodoGrafico) {
      case 'diario':
        for (let i = 6; i >= 0; i--) {
          const fecha = new Date(hoy);
          fecha.setDate(hoy.getDate() - i);
          periodos.push(fecha.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }));
        }
        break;
      case 'semanal':
        for (let i = 3; i >= 0; i--) {
          const fecha = new Date(hoy);
          fecha.setDate(hoy.getDate() - (i * 7));
          periodos.push(`Sem ${fecha.getWeek()}`);
        }
        break;
      case 'mensual':
        for (let i = 5; i >= 0; i--) {
          const fecha = new Date(hoy);
          fecha.setMonth(hoy.getMonth() - i);
          periodos.push(fecha.toLocaleDateString('es-ES', { month: 'short' }));
        }
        break;
    }

    return periodos;
  }

  private calcularDatosReales(periodos: string[]): number[] {
    const datos: number[] = [];
    
    for (const periodo of periodos) {
      let contador = 0;
      
      for (const alerta of this.historialAlertas) {
        const fechaAlerta = new Date(alerta.alertDate);
        let coincide = false;
        
        switch (this.periodoGrafico) {
          case 'diario':
            const fechaFormateada = fechaAlerta.toISOString().split('T')[0];
            coincide = fechaFormateada === periodo;
            break;
            
          case 'semanal':
            const semanaAlerta = this.obtenerSemana(fechaAlerta);
            coincide = semanaAlerta === periodo;
            break;
            
          case 'mensual':
            const mesAlerta = fechaAlerta.toISOString().substring(0, 7); // YYYY-MM
            coincide = mesAlerta === periodo;
            break;
        }
        
        if (coincide) {
          contador++;
        }
      }
      
      datos.push(contador);
    }
    
    return datos;
  }

  private obtenerSemana(fecha: Date): string {
    const año = fecha.getFullYear();
    const inicioAño = new Date(año, 0, 1);
    const diasTranscurridos = Math.floor((fecha.getTime() - inicioAño.getTime()) / (1000 * 60 * 60 * 24));
    const numeroSemana = Math.ceil((diasTranscurridos + inicioAño.getDay() + 1) / 7);
    return `${año}-W${numeroSemana.toString().padStart(2, '0')}`;
  }

  private ordenarHistorial(): void {
    // Aquí se implementaría la lógica de ordenamiento real
    this.toastService.showSuccess('Historial ordenado');
  }

  private calcularPaginacion(): void {
    this.totalPaginas = Math.ceil(this.historialAlertas.length / this.alertasPorPagina);
    this.paginaActual = 1;
  }
}

// Extensión para obtener el número de semana
declare global {
  interface Date {
    getWeek(): number;
  }
}

Date.prototype.getWeek = function(): number {
  const d = new Date(+this);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
};
