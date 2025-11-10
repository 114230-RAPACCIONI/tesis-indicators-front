import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { LineChartComponent } from '../../../shared/components/line-chart/line-chart.component';
import { AlertService, AlertDto, AlertFilterDto, AlertSeverity, AlertType } from '../../../core/services/alert.service';
import { SeverityMapperService } from '../../../core/services/severity-mapper.service';
import { AreaService } from '../../../core/services/area.service';
import { IndicatorService } from '../../../core/services/indicator.service';
import { catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';
import { LoadingSkeletonComponent } from '../../../shared/components/loading-skeleton/loading-skeleton.component';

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
  imports: [CommonModule, ReactiveFormsModule, FormsModule, LineChartComponent, PageHeaderComponent, LoadingSkeletonComponent],
  templateUrl: './historial-alertas.component.html',
  styleUrls: ['./historial-alertas.component.css']
})
export class HistorialAlertasComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private alertService = inject(AlertService);
  private severityMapper = inject(SeverityMapperService);
  private areaService = inject(AreaService);
  private indicatorService = inject(IndicatorService);

  filtrosForm = new FormGroup({
    fechaInicio: new FormControl<string>(''),
    fechaFin: new FormControl<string>(''),
    severidad: new FormControl<string>(''),
    tipo: new FormControl<string>(''),
    area: new FormControl<string>(''),
    indicador: new FormControl<string>(''),
    estado: new FormControl<string>(''),
    busquedaTexto: new FormControl<string>('')
  });

  historialAlertas: AlertaHistorico[] = [];
  estadisticasHistorial: EstadisticasHistorial | null = null;
  datosGraficoTendencias: DatosGraficoTendencias | null = null;
  paginaActual = 1;
  totalPaginas = 1;
  alertasPorPagina = 10;
  ordenamiento = 'fecha-desc';
  periodoGrafico = 'diario';
  isLoading = false;

  // Datos para el gráfico de líneas
  chartData: any = null;
  chartOptions: any = null;

  // Opciones dinámicas para filtros
  severidades: Array<{value: string, label: string}> = [];
  tiposAlerta: Array<{value: string, label: string}> = [
    { value: '', label: 'Todos los tipos' },
    { value: 'OutOfRange', label: 'Indicador fuera de rango' },
    { value: 'NotRecorded', label: 'Indicador no registrado' },
    { value: 'NegativeTrend', label: 'Tendencia negativa' },
    { value: 'TargetNotMet', label: 'Meta no alcanzada' },
    { value: 'AnomalyDetected', label: 'Anomalía detectada' }
  ];
  areas: Array<{value: string, label: string}> = [];
  indicadores: Array<{value: string, label: string}> = [];
  estados: Array<{value: string, label: string}> = [
    { value: '', label: 'Todos' },
    { value: 'activa', label: 'Activa' },
    { value: 'resuelta', label: 'Resuelta' },
    { value: 'escalada', label: 'Escalada' },
    { value: 'cerrada', label: 'Cerrada' },
    { value: 'cancelada', label: 'Cancelada' }
  ];

  // Modal de detalles
  mostrarModalDetalles = false;
  alertaSeleccionada: AlertaHistorico | null = null;

  ngOnInit(): void {
    this.cargarOpcionesFiltros();
    this.inicializarFechas();
    this.cargarHistorial();
  }

  cargarOpcionesFiltros(): void {
    // Cargar severidades
    this.severidades = [
      { value: 'critica', label: 'Crítica' },
      { value: 'alta', label: 'Alta' },
      { value: 'media', label: 'Media' },
      { value: 'baja', label: 'Baja' }
    ];

    // Cargar áreas dinámicamente
    this.areaService.getVisibleAreas().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.areas = response.data.map(area => ({
            value: area.id.toString(),
            label: area.name
          }));
        }
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
        // Fallback a opciones estáticas
        this.areas = [
          { value: '1', label: 'Maternidad' },
          { value: '2', label: 'Neonatología' },
          { value: '3', label: 'UCI Neonatal' },
          { value: '4', label: 'Quirúrgico' },
          { value: '5', label: 'Ambulatorio' }
        ];
      }
    });

    // Cargar indicadores dinámicamente
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.indicadores = response.data.map(indicator => ({
            value: (indicator.id || 0).toString(),
            label: indicator.name
          }));
        }
      },
      error: (error) => {
        console.error('Error al cargar indicadores:', error);
        // Fallback a opciones estáticas
        this.indicadores = [
          { value: '1', label: 'Tasa de Cesáreas' },
          { value: '2', label: 'Mortalidad Materna' },
          { value: '3', label: 'Ocupación UCI' },
          { value: '4', label: 'Tasa de Infección' },
          { value: '5', label: 'Tiempo de Estancia' }
        ];
      }
    });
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
    this.isLoading = true;
    this.loadingService.show();

    // Mapear tipo de alerta
    let alertType: AlertType | undefined;
    if (this.filtrosForm.value.tipo && this.filtrosForm.value.tipo !== '') {
      alertType = this.filtrosForm.value.tipo as AlertType;
    }

    const filters: AlertFilterDto = {
      dateFrom: this.filtrosForm.value.fechaInicio || undefined,
      dateTo: this.filtrosForm.value.fechaFin || undefined,
      severity: this.severityMapper.mapToBackend(this.filtrosForm.value.severidad || ''),
      type: alertType,
      areaId: this.filtrosForm.value.area ? parseInt(this.filtrosForm.value.area) : undefined,
      indicatorId: this.filtrosForm.value.indicador ? parseInt(this.filtrosForm.value.indicador) : undefined,
      isResolved: this.filtrosForm.value.estado === 'resuelta' ? true :
                  this.filtrosForm.value.estado === 'activa' ? false :
                  this.filtrosForm.value.estado === '' ? undefined : undefined,
      searchText: this.filtrosForm.value.busquedaTexto || undefined,
      orderBy: this.ordenamiento === 'fecha-desc' ? 'AlertDate' :
               this.ordenamiento === 'fecha-asc' ? 'AlertDate' :
               this.ordenamiento === 'severidad' ? 'Severity' :
               this.ordenamiento === 'area' ? 'AreaName' : 'AlertDate',
      orderAscending: this.ordenamiento === 'fecha-asc',
      page: this.paginaActual,
      pageSize: this.alertasPorPagina
    };

    console.log('🔍 Cargando historial con filtros:', filters);
    console.log('🔍 Estado seleccionado:', this.filtrosForm.value.estado);
    console.log('🔍 isResolved enviado:', filters.isResolved);

    // Usar Observables correctamente en lugar de toPromise() deprecado
    this.alertService.getAlertHistory(filters).pipe(
      catchError(error => {
        console.error('❌ Error cargando historial:', error);
        this.isLoading = false;
        this.loadingService.hide();
        this.toastService.showError('Error al cargar el historial de alertas');
        // Retornar respuesta vacía en caso de error
        return of({
          success: false,
          message: 'Error al cargar historial',
          data: {
            data: [],
            totalCount: 0,
            page: 1,
            pageSize: this.alertasPorPagina,
            totalPages: 0
          }
        });
      })
    ).subscribe({
      next: (response: any) => {
      this.isLoading = false;
      this.loadingService.hide();
      console.log('📡 Respuesta del backend:', response);
      console.log('📊 Estructura de response.data:', response?.data);

      if (response && response.success && response.data) {
        // Verificar diferentes estructuras posibles de respuesta
        let alertas: any[] = [];
          let totalCount = 0;
        let totalPages = 1;
          let currentPage = 1;

        if (response.data.data && Array.isArray(response.data.data)) {
            // Estructura: { data: { data: [...], totalPages: X, totalCount: X } }
          alertas = response.data.data;
          totalPages = response.data.totalPages || 1;
            totalCount = response.data.totalCount || 0;
            currentPage = response.data.page || 1;
        } else if (Array.isArray(response.data)) {
          // Estructura: { data: [...] }
          alertas = response.data;
            totalCount = alertas.length;
        } else if (response.data.items && Array.isArray(response.data.items)) {
          // Estructura: { data: { items: [...], totalPages: X } }
          alertas = response.data.items;
          totalPages = response.data.totalPages || 1;
            totalCount = response.data.totalCount || 0;
            currentPage = response.data.page || 1;
        }

          console.log('📋 Alertas extraídas:', alertas.length, 'alertas de', totalCount, 'totales');

          this.historialAlertas = alertas;
          this.totalPaginas = totalPages;
          this.paginaActual = currentPage;

          if (alertas.length > 0) {
          this.calcularEstadisticas();
          this.generarDatosGrafico();
            this.toastService.showSuccess(`Historial cargado: ${alertas.length} alertas de ${totalCount} totales`);
          } else {
            this.historialAlertas = [];
            this.estadisticasHistorial = null;
            this.datosGraficoTendencias = null;
            this.toastService.showError('No se encontraron alertas con los filtros seleccionados');
          }
        } else {
          this.historialAlertas = [];
          this.estadisticasHistorial = null;
          this.datosGraficoTendencias = null;
          this.toastService.showError(response?.message || 'No se pudieron cargar las alertas');
      }
      },
      error: (error) => {
      this.loadingService.hide();
        console.error('❌ Error crítico cargando historial:', error);
        this.historialAlertas = [];
        this.estadisticasHistorial = null;
        this.datosGraficoTendencias = null;
        this.toastService.showError('Error de conexión con el servidor');
      }
    });
  }

  aplicarFiltros(): void {
    this.paginaActual = 1; // Resetear a la primera página
    this.cargarHistorial();
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset({
      fechaInicio: '',
      fechaFin: '',
      severidad: '',
      tipo: '',
      area: '',
      indicador: '',
      estado: '',
      busquedaTexto: ''
    });
    this.inicializarFechas();
    this.paginaActual = 1;
    this.cargarHistorial();
    this.toastService.showSuccess('Filtros limpiados');
  }


  cambiarPeriodoGrafico(periodo: string): void {
    this.periodoGrafico = periodo;
    this.generarDatosGrafico();
  }

  cambiarOrdenamiento(): void {
    this.ordenarHistorial();
  }

  verDetallesCompletos(alerta: AlertaHistorico): void {
    this.alertaSeleccionada = alerta;
    this.mostrarModalDetalles = true;
  }

  cerrarModalDetalles(): void {
    this.mostrarModalDetalles = false;
    this.alertaSeleccionada = null;
  }

  reproducirAlerta(alerta: AlertaHistorico): void {
    this.loadingService.show('Reproduciendo alerta...');

    // Simular la reproducción de la alerta
    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess(`Alerta "${alerta.title}" reproducida exitosamente`);

      // Aquí se podría implementar la lógica real de reproducción
      // Por ejemplo, recrear la alerta con los mismos parámetros
      console.log('🔄 Reproduciendo alerta:', alerta);
    }, 1500);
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
        type: AlertType.OutOfRange,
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
        type: AlertType.OutOfRange,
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
        type: AlertType.OutOfRange,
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
        type: AlertType.OutOfRange,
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
        type: AlertType.OutOfRange,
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
    const hoy = new Date();

    for (let i = 0; i < periodos.length; i++) {
      let contador = 0;
      let fechaInicio: Date;
      let fechaFin: Date;

      // Calcular el rango de fechas para este período
      switch (this.periodoGrafico) {
        case 'diario':
          fechaInicio = new Date(hoy);
          fechaInicio.setDate(hoy.getDate() - (periodos.length - 1 - i));
          fechaInicio.setHours(0, 0, 0, 0);
          fechaFin = new Date(fechaInicio);
          fechaFin.setHours(23, 59, 59, 999);
          break;

        case 'semanal':
          fechaInicio = new Date(hoy);
          fechaInicio.setDate(hoy.getDate() - ((periodos.length - 1 - i) * 7));
          fechaInicio.setHours(0, 0, 0, 0);
          fechaFin = new Date(fechaInicio);
          fechaFin.setDate(fechaFin.getDate() + 6);
          fechaFin.setHours(23, 59, 59, 999);
          break;

        case 'mensual':
          fechaInicio = new Date(hoy.getFullYear(), hoy.getMonth() - (periodos.length - 1 - i), 1);
          fechaInicio.setHours(0, 0, 0, 0);
          fechaFin = new Date(fechaInicio.getFullYear(), fechaInicio.getMonth() + 1, 0);
          fechaFin.setHours(23, 59, 59, 999);
          break;

        default:
          fechaInicio = new Date();
          fechaFin = new Date();
      }

      // Contar alertas en este período
      for (const alerta of this.historialAlertas) {
        const fechaAlerta = new Date(alerta.alertDate);
        if (fechaAlerta >= fechaInicio && fechaAlerta <= fechaFin) {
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

  // Métodos para mapeo de severidad usando SeverityMapperService
  obtenerIconoSeveridad(severity: string): string {
    const frontendSeverity = this.severityMapper.mapFromBackend(severity as any);
    return this.severityMapper.getSeverityIcon(frontendSeverity);
  }

  obtenerClaseSeveridad(severity: string): string {
    const frontendSeverity = this.severityMapper.mapFromBackend(severity as any);
    return this.severityMapper.getSeverityClass(frontendSeverity);
  }

  obtenerClaseBadgeSeveridad(severity: string): string {
    const frontendSeverity = this.severityMapper.mapFromBackend(severity as any);
    return this.severityMapper.getBadgeClass(frontendSeverity);
  }

  /**
   * Limpiar título de alerta removiendo información técnica
   */
  limpiarTituloAlerta(tituloOriginal: string, nombreIndicador: string): string {
    // Si el título contiene información técnica como "AnomalyDetected - " o "OutOfRange - "
    if (tituloOriginal.includes(' - ')) {
      // Extraer solo la parte después del " - " y antes del " (severidad)"
      const partes = tituloOriginal.split(' - ');
      if (partes.length > 1) {
        let tituloLimpio = partes[1];
        // Remover la severidad al final como "(Low)", "(Medium)", etc.
        tituloLimpio = tituloLimpio.replace(/\s*\([^)]+\)\s*$/, '');
        return tituloLimpio;
      }
    }

    // Si no tiene el formato esperado, usar el nombre del indicador como título
    return nombreIndicador || 'Alerta de Indicador';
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
