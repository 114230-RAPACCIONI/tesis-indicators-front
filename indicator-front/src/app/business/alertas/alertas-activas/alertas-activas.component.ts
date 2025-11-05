import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AlertService, AlertDto, AlertFilterDto, AlertSeverity, AlertType } from '../../../core/services/alert.service';
import { SeverityMapperService } from '../../../core/services/severity-mapper.service';
import { AreaService } from '../../../core/services/area.service';
import { IndicatorService } from '../../../core/services/indicator.service';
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
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './alertas-activas.component.html',
  styleUrls: ['./alertas-activas.component.css']
})
export class AlertasActivasComponent implements OnInit {
  private alertService = inject(AlertService);
  private severityMapper = inject(SeverityMapperService);
  private areaService = inject(AreaService);
  private indicatorService = inject(IndicatorService);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  filtrosForm = new FormGroup({
    severidad: new FormControl<string>(''),
    tipo: new FormControl<string>(''),
    area: new FormControl<string>(''),
    indicador: new FormControl<string>(''),
    estado: new FormControl<string>(''),
    fechaDesde: new FormControl<string>(''),
    fechaHasta: new FormControl<string>(''),
    busquedaTexto: new FormControl<string>('')
  });

  alertas: Alerta[] = [];
  alertasBackend: AlertDto[] = [];
  resumenAlertas: ResumenAlertas | null = null;
  paginaActual = 1;
  totalPaginas = 1;
  alertasPorPagina = 10;
  totalAlertas = 0;

  // Ordenamiento
  ordenamientoActual: { campo: string; ascendente: boolean } = {
    campo: 'AlertDate',
    ascendente: false
  };

  // Tipos de alerta (basados en el backend)
  tiposAlerta: Array<{value: string, label: string}> = [
    { value: '', label: 'Todos los tipos' },
    { value: 'OutOfRange', label: 'Indicador fuera de rango' },
    { value: 'NotRecorded', label: 'Indicador no registrado' },
    { value: 'NegativeTrend', label: 'Tendencia negativa' },
    { value: 'TargetNotMet', label: 'Meta no alcanzada' },
    { value: 'AnomalyDetected', label: 'Anomalía detectada' }
  ];

  // Modal de detalles
  mostrarModalDetalles: boolean = false;
  alertaSeleccionada: Alerta | null = null;

  // Modal de gestión
  mostrarModalGestion: boolean = false;
  tipoAccion: 'revision' | 'escalacion' | 'resolucion' | null = null;
  comentarioAccion: string = '';
  justificacionResolucion: string = '';
  accionCorrectiva: string = '';
  errorJustificacion: boolean = false;
  errorComentario: boolean = false;

  // Opciones dinámicas para filtros
  severidades: Array<{value: string, label: string}> = [];
  areas: Array<{value: string, label: string, id?: number}> = [];
  indicadores: Array<{value: string, label: string, id?: number}> = [];
  estados: Array<{value: string, label: string}> = [
    { value: '', label: 'Todos' },
    { value: 'activa', label: 'Activa' },
    { value: 'resueltas', label: 'Resueltas' },
    { value: 'en_revision', label: 'En Revisión' },
    { value: 'escalada', label: 'Escalada' }
  ];

  ngOnInit(): void {
    this.cargarOpcionesFiltros();
    this.cargarAlertas();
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
          this.areas = [
            { value: '', label: 'Todas las áreas' },
            ...response.data.map(area => ({
              value: area.id.toString(),
              label: area.name,
              id: area.id
            }))
          ];
        }
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
        // Fallback a opciones estáticas
        this.areas = [
          { value: 'maternidad', label: 'Maternidad' },
          { value: 'neonatologia', label: 'Neonatología' },
          { value: 'uci', label: 'UCI Neonatal' },
          { value: 'quirurgico', label: 'Quirúrgico' },
          { value: 'ambulatorio', label: 'Ambulatorio' }
        ];
      }
    });

    // Cargar indicadores dinámicamente
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.indicadores = [
            { value: '', label: 'Todos los indicadores' },
            ...response.data.map(indicator => ({
              value: (indicator.id || 0).toString(),
              label: indicator.name,
              id: indicator.id
            }))
          ];
        }
      },
      error: (error) => {
        console.error('Error al cargar indicadores:', error);
        // Fallback a opciones estáticas
        this.indicadores = [
          { value: 'tasa-cesareas', label: 'Tasa de Cesáreas' },
          { value: 'mortalidad-materna', label: 'Mortalidad Materna' },
          { value: 'ocupacion-uci', label: 'Ocupación UCI' },
          { value: 'tasa-infeccion', label: 'Tasa de Infección' },
          { value: 'tiempo-estancia', label: 'Tiempo de Estancia' }
        ];
      }
    });
  }

  cargarAlertas(): void {
    console.log('🔍 AlertasActivasComponent - cargarAlertas iniciado (ALERTAS REALES del sistema)');

    // Obtener valores del formulario
    const formValues = this.filtrosForm.value;
    
    // Convertir fecha desde
    let dateFrom: string | undefined;
    if (formValues.fechaDesde) {
      const fecha = new Date(formValues.fechaDesde);
      dateFrom = fecha.toISOString().split('T')[0];
    }

    // Convertir fecha hasta
    let dateTo: string | undefined;
    if (formValues.fechaHasta) {
      const fecha = new Date(formValues.fechaHasta);
      dateTo = fecha.toISOString().split('T')[0];
    }

    // Mapear tipo de alerta
    let alertType: AlertType | undefined;
    if (formValues.tipo && formValues.tipo !== '') {
      alertType = formValues.tipo as AlertType;
    }

    // Mapear área
    let areaId: number | undefined;
    if (formValues.area && formValues.area !== '') {
      const area = this.areas.find(a => a.value === formValues.area);
      areaId = area?.id ? Number(area.id) : Number(formValues.area);
    }

    // Mapear indicador
    let indicatorId: number | undefined;
    if (formValues.indicador && formValues.indicador !== '') {
      const indicador = this.indicadores.find(i => i.value === formValues.indicador);
      indicatorId = indicador?.id ? Number(indicador.id) : Number(formValues.indicador);
    }

    const filtros: AlertFilterDto = {
      page: this.paginaActual,
      pageSize: this.alertasPorPagina,
      isResolved: formValues.estado === 'resueltas' ? true :
                  formValues.estado === 'activas' ? false : undefined,
      severity: this.severityMapper.mapToBackend(formValues.severidad || ''),
      type: alertType,
      areaId: areaId,
      indicatorId: indicatorId,
      dateFrom: dateFrom,
      dateTo: dateTo,
      searchText: formValues.busquedaTexto || undefined,
      orderBy: this.ordenamientoActual.campo,
      orderAscending: this.ordenamientoActual.ascendente
    };

    console.log('📋 Filtros aplicados:', {
      page: filtros.page,
      pageSize: filtros.pageSize,
      isResolved: filtros.isResolved,
      severity: filtros.severity,
      orderBy: filtros.orderBy
    });

    this.alertService.getAlertsWithFilters(filtros).subscribe({
      next: (response: any) => {
        console.log('📡 Respuesta del backend recibida (AlertController - Alertas reales):', response);

        if (response.success && response.data) {
          this.alertasBackend = response.data.items || response.data.data;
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

          // Cargar resumen de TODAS las alertas (sin paginación)
          this.cargarResumenCompleto();

          this.loadingService.hide();
          this.toastService.showSuccess(`${this.totalAlertas} alertas cargadas exitosamente`);
          console.log('✅ AlertasActivasComponent - cargarAlertas completado exitosamente (ALERTAS REALES)');
        } else {
          console.error('❌ Respuesta del backend no exitosa:', response);
          this.loadingService.hide();
          this.toastService.showError(response.message || 'Error al cargar alertas');
        }
      },
      error: (error: any) => {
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
   * Ordenar por columna
   */
  ordenarPorColumna(campo: string): void {
    if (this.ordenamientoActual.campo === campo) {
      // Cambiar dirección si es la misma columna
      this.ordenamientoActual.ascendente = !this.ordenamientoActual.ascendente;
    } else {
      // Nueva columna, ordenar descendente por defecto
      this.ordenamientoActual.campo = campo;
      this.ordenamientoActual.ascendente = false;
    }
    
    // Resetear a primera página
    this.paginaActual = 1;
    
    // Recargar alertas con nuevo ordenamiento
    this.cargarAlertas();
  }

  /**
   * Obtener icono de ordenamiento para una columna
   */
  getOrdenamientoIcono(campo: string): string {
    if (this.ordenamientoActual.campo !== campo) {
      return 'bi-arrow-down-up'; // Sin ordenar
    }
    return this.ordenamientoActual.ascendente ? 'bi-arrow-up' : 'bi-arrow-down';
  }

  /**
   * Aplicar filtros
   */
  aplicarFiltros(): void {
    this.paginaActual = 1; // Resetear a primera página
    this.cargarAlertas();
  }

  /**
   * Limpiar filtros
   */
  limpiarFiltros(): void {
    this.filtrosForm.reset({
      severidad: '',
      tipo: '',
      area: '',
      indicador: '',
      estado: '',
      fechaDesde: '',
      fechaHasta: '',
      busquedaTexto: ''
    });
    this.paginaActual = 1;
    this.cargarAlertas();
  }

  /**
   * Convertir alertas del backend al formato del componente
   */
  private convertirAlertasBackend(alertasBackend: AlertDto[]): Alerta[] {
    return alertasBackend.map(alert => ({
      id: alert.id,
      titulo: this.limpiarTituloAlerta(alert.title, alert.indicatorName || 'Indicador'),
      descripcion: alert.message,
      severidad: this.severityMapper.mapFromBackend(alert.severity) as 'alta' | 'media' | 'baja' | 'critica',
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
   * Limpiar título de alerta removiendo información técnica
   */
  private limpiarTituloAlerta(tituloOriginal: string, nombreIndicador: string): string {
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

  /**
   * Generar recomendaciones basadas en la alerta
   */
  private generarRecomendaciones(alert: AlertDto): string[] {
    const recomendaciones: string[] = [];

    if (alert.type === AlertType.OutOfRange) {
      recomendaciones.push('Revisar los datos ingresados para confirmar su exactitud');
      recomendaciones.push('Analizar las causas del desvío del rango esperado');
    }

    if (alert.type === AlertType.NotRecorded) {
      recomendaciones.push('Verificar que el indicador se haya registrado correctamente');
      recomendaciones.push('Revisar el calendario de registro del indicador');
    }

    if (alert.type === AlertType.NegativeTrend) {
      recomendaciones.push('Analizar la tendencia negativa del indicador');
      recomendaciones.push('Implementar medidas correctivas para revertir la tendencia');
    }

    if (alert.type === AlertType.TargetNotMet) {
      recomendaciones.push('Implementar acciones correctivas para alcanzar la meta');
      recomendaciones.push('Revisar el plan de acción del indicador');
    }

    if (alert.type === AlertType.AnomalyDetected) {
      recomendaciones.push('Revisar la anomalía detectada en los datos');
      recomendaciones.push('Verificar la validez del registro y comparar con valores históricos');
    }

    if (alert.severity === AlertSeverity.Critical) {
      recomendaciones.push('⚠️ Alerta crítica - requiere acción inmediata');
      recomendaciones.push('Notificar al supervisor responsable');
    }

    if (recomendaciones.length === 0) {
      recomendaciones.push('Revisar el indicador y tomar las medidas necesarias');
    }

    return recomendaciones;
  }

  /**
   * Mapear severidad del formulario al formato del backend (usar SeverityMapperService)
   */
  private mapSeverityToBackend(severidad: string): string | undefined {
    if (!severidad) return undefined;
    return this.severityMapper.mapToBackend(severidad);
  }

  actualizarAlertas(): void {
    this.cargarAlertas();
    // También actualizar el resumen después de cargar las alertas
    setTimeout(() => {
      this.cargarResumenCompleto();
    }, 500); // Pequeño delay para asegurar que cargarAlertas termine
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
    this.alertaSeleccionada = alerta;
    this.mostrarModalDetalles = true;
    console.log('🔍 Abriendo detalles de alerta:', alerta);
  }

  marcarEnRevision(alerta: Alerta): void {
    this.alertaSeleccionada = alerta;
    this.tipoAccion = 'revision';
    this.comentarioAccion = '';
    this.mostrarModalGestion = true;
    console.log('🔄 Marcando alerta en revisión:', alerta);
  }

  escalarAlerta(alerta: Alerta): void {
    this.alertaSeleccionada = alerta;
    this.tipoAccion = 'escalacion';
    this.comentarioAccion = '';
    this.mostrarModalGestion = true;
    console.log('📈 Escalando alerta:', alerta);
  }

  resolverAlerta(alerta: Alerta): void {
    this.alertaSeleccionada = alerta;
    this.tipoAccion = 'resolucion';
    this.justificacionResolucion = '';
    this.comentarioAccion = '';
    this.accionCorrectiva = '';
    this.errorJustificacion = false;
    this.errorComentario = false;
    this.mostrarModalGestion = true;
    console.log('✅ Resolviendo alerta:', alerta);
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
    return this.severityMapper.getSeverityIcon(severidad);
  }

  obtenerClaseSeveridad(severidad: string): string {
    return this.severityMapper.getSeverityClass(severidad);
  }

  obtenerClaseBadgeSeveridad(severidad: string): string {
    return this.severityMapper.getBadgeClass(severidad);
  }

  /**
   * Obtener contador de alertas por severidad
   */
  getContadorPorSeveridad(severidad: string): number {
    if (!this.resumenAlertas) return 0;
    
    const map: { [key: string]: number } = {
      'critica': this.resumenAlertas.criticas,
      'alta': this.resumenAlertas.altas,
      'media': this.resumenAlertas.medias,
      'baja': this.resumenAlertas.bajas
    };
    
    return map[severidad] || 0;
  }

  /**
   * Filtrar por severidad usando chip
   */
  filtrarPorSeveridad(severidad: string): void {
    if (severidad === '') {
      // Limpiar filtro de severidad
      this.filtrosForm.patchValue({ severidad: '' });
    } else if (this.filtrosForm.value.severidad === severidad) {
      // Si ya está seleccionada, quitar el filtro
      this.filtrosForm.patchValue({ severidad: '' });
    } else {
      // Aplicar filtro de severidad
      this.filtrosForm.patchValue({ severidad: severidad });
    }
    this.aplicarFiltros();
  }

  /**
   * Verificar si una severidad está activa como filtro
   */
  isSeveridadActiva(severidad: string): boolean {
    return this.filtrosForm.value.severidad === severidad;
  }

  /**
   * Obtener clase CSS para chip de severidad
   */
  getSeveridadChipClass(severidad: string): string {
    const baseClass = 'severity-chip';
    const severityClasses: { [key: string]: string } = {
      'critica': 'severity-critical',
      'alta': 'severity-high',
      'media': 'severity-medium',
      'baja': 'severity-low'
    };
    
    const classList = [baseClass, severityClasses[severidad] || ''];
    
    if (this.isSeveridadActiva(severidad)) {
      classList.push('active');
    }
    
    return classList.filter(c => c).join(' ');
  }

  /**
   * Obtener color de fondo para chip de severidad
   */
  getSeveridadChipColor(severidad: string): string {
    const colors: { [key: string]: string } = {
      'critica': '#dc3545',
      'alta': '#fd7e14',
      'media': '#ffc107',
      'baja': '#17a2b8'
    };
    
    return colors[severidad] || '#6c757d';
  }

  obtenerClaseModalHeader(): string {
    if (!this.tipoAccion) return '';
    const clases = {
      'revision': 'bg-warning',
      'escalacion': 'bg-danger',
      'resolucion': 'bg-success'
    };
    return clases[this.tipoAccion] || '';
  }

  obtenerIconoModalHeader(): string {
    if (!this.tipoAccion) return '';
    const iconos = {
      'revision': 'bi-clock-fill',
      'escalacion': 'bi-arrow-up-circle-fill',
      'resolucion': 'bi-check-circle-fill'
    };
    return iconos[this.tipoAccion] || '';
  }

  obtenerTituloModalHeader(): string {
    if (!this.tipoAccion) return '';
    const titulos = {
      'revision': 'Marcar en Revisión',
      'escalacion': 'Escalar Alerta',
      'resolucion': 'Resolver Alerta'
    };
    return titulos[this.tipoAccion] || '';
  }

  obtenerClaseBotonConfirmar(): string {
    if (!this.tipoAccion) return '';
    const clases = {
      'revision': 'btn-warning',
      'escalacion': 'btn-danger',
      'resolucion': 'btn-success'
    };
    return clases[this.tipoAccion] || '';
  }

  obtenerIconoBotonConfirmar(): string {
    if (!this.tipoAccion) return '';
    const iconos = {
      'revision': 'bi-clock-fill',
      'escalacion': 'bi-arrow-up-circle-fill',
      'resolucion': 'bi-check-circle-fill'
    };
    return iconos[this.tipoAccion] || '';
  }

  obtenerTextoBotonConfirmar(): string {
    if (!this.tipoAccion) return '';
    const textos = {
      'revision': 'Marcar en Revisión',
      'escalacion': 'Escalar',
      'resolucion': 'Resolver'
    };
    return textos[this.tipoAccion] || '';
  }

  /**
   * Cargar resumen completo de todas las alertas (sin paginación)
   */
  private cargarResumenCompleto(): void {
    const filtrosResumen: AlertFilterDto = {
      isResolved: false,
      severity: undefined, // Sin filtro de severidad para el resumen total
      orderBy: 'AlertDate',
      orderAscending: false,
      page: 1,
      pageSize: 1000 // Cargar todas las alertas para el resumen
    };

    this.alertService.getAlertsWithFilters(filtrosResumen).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          const todasLasAlertas = response.data.items || response.data.data;
          this.calcularResumen(todasLasAlertas);
          console.log('📈 Resumen completo calculado:', this.resumenAlertas);
        } else {
          // Fallback al resumen de la página actual
          this.calcularResumen(this.alertasBackend);
        }
      },
      error: (error: any) => {
        console.warn('⚠️ Error al cargar resumen completo, usando página actual:', error);
        this.calcularResumen(this.alertasBackend);
      }
    });
  }

  private calcularResumen(alertasParaResumen: any[] = []): void {
    // Usar las alertas proporcionadas o las del backend como fallback
    const alertas = alertasParaResumen.length > 0 ? alertasParaResumen : this.alertasBackend;
    console.log('📊 Calculando resumen - Total alertas:', alertas.length);

    const criticas = alertas.filter(a => {
      const severidad = 'severity' in a ? a.severity : a.severidad;
      return this.severityMapper.mapFromBackend(severidad) === 'critica';
    }).length;

    const altas = alertas.filter(a => {
      const severidad = 'severity' in a ? a.severity : a.severidad;
      return this.severityMapper.mapFromBackend(severidad) === 'alta';
    }).length;

    const medias = alertas.filter(a => {
      const severidad = 'severity' in a ? a.severity : a.severidad;
      return this.severityMapper.mapFromBackend(severidad) === 'media';
    }).length;

    const bajas = alertas.filter(a => {
      const severidad = 'severity' in a ? a.severity : a.severidad;
      return this.severityMapper.mapFromBackend(severidad) === 'baja';
    }).length;

    this.resumenAlertas = {
      criticas,
      altas,
      medias,
      bajas,
      total: alertas.length
    };

    console.log('📈 Resumen calculado:', {
      criticas,
      altas,
      medias,
      bajas,
      total: alertas.length
    });
  }

  private calcularPaginacion(): void {
    // Usar el total de alertas del backend para la paginación, no solo las de la página actual
    const totalAlertas = this.totalAlertas || this.alertasBackend.length || this.alertas.length;
    this.totalPaginas = Math.ceil(totalAlertas / this.alertasPorPagina);
    if (this.paginaActual < 1) this.paginaActual = 1;
    console.log('📄 Paginación calculada - Total alertas:', totalAlertas, 'Total páginas:', this.totalPaginas);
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

  /**
   * Cerrar modal de detalles
   */
  cerrarModalDetalles(): void {
    this.mostrarModalDetalles = false;
    this.alertaSeleccionada = null;
  }

  /**
   * Cerrar modal de gestión
   */
  cerrarModalGestion(): void {
    this.mostrarModalGestion = false;
    this.alertaSeleccionada = null;
    this.tipoAccion = null;
    this.comentarioAccion = '';
    this.justificacionResolucion = '';
    this.accionCorrectiva = '';
    this.errorJustificacion = false;
    this.errorComentario = false;
  }

  /**
   * Confirmar acción de gestión
   */
  confirmarAccion(): void {
    if (!this.alertaSeleccionada || !this.tipoAccion) {
      this.toastService.showError('Error: No se ha seleccionado una alerta o acción');
      return;
    }

    // Resetear errores
    this.errorJustificacion = false;
    this.errorComentario = false;

    // Validaciones según el tipo de acción
    if (this.tipoAccion === 'resolucion') {
      if (!this.justificacionResolucion || this.justificacionResolucion.trim() === '') {
        this.errorJustificacion = true;
        this.toastService.showError('Debe ingresar una justificación para resolver la alerta');
        return;
      }
      if (this.justificacionResolucion.trim().length < 10) {
        this.errorJustificacion = true;
        this.toastService.showError('La justificación debe tener al menos 10 caracteres');
        return;
      }
    }

    if (this.tipoAccion === 'escalacion') {
      if (!this.comentarioAccion || this.comentarioAccion.trim() === '') {
        this.errorComentario = true;
        this.toastService.showError('Debe ingresar un comentario para escalar la alerta');
        return;
      }
      if (this.comentarioAccion.trim().length < 10) {
        this.errorComentario = true;
        this.toastService.showError('El comentario debe tener al menos 10 caracteres');
        return;
      }
    }

    // Ejecutar acción según el tipo
    switch (this.tipoAccion) {
      case 'revision':
        this.ejecutarMarcarEnRevision();
        break;
      case 'escalacion':
        this.ejecutarEscalarAlerta();
        break;
      case 'resolucion':
        this.ejecutarResolverAlerta();
        break;
    }
  }

  /**
   * Ejecutar marcar en revisión
   */
  private ejecutarMarcarEnRevision(): void {
    if (!this.alertaSeleccionada) return;

    this.loadingService.show('Marcando alerta en revisión...');

    // Simular llamada API (reemplazar con llamada real)
    setTimeout(() => {
      // Actualizar el estado en la lista local
      const alertaIndex = this.alertas.findIndex(a => a.id === this.alertaSeleccionada!.id);
      if (alertaIndex !== -1) {
        this.alertas[alertaIndex].estado = 'en_revision';
      }

      // Actualizar en el backend array también
      const alertaBackendIndex = this.alertasBackend.findIndex(a => a.id === this.alertaSeleccionada!.id);
      if (alertaBackendIndex !== -1) {
        // Para las alertas del backend, solo podemos marcar como resuelta o no
        // this.alertasBackend[alertaBackendIndex].isResolved = false; // Mantener como no resuelta
      }

      this.loadingService.hide();
      this.toastService.showSuccess('Alerta marcada como "En Revisión"');
      this.cerrarModalGestion();

      // Actualizar resumen sin recargar toda la página
      this.cargarResumenCompleto();
    }, 1000);
  }

  /**
   * Ejecutar escalar alerta
   */
  private ejecutarEscalarAlerta(): void {
    if (!this.alertaSeleccionada) return;

    this.loadingService.show('Escalando alerta...');

    // Llamada real al backend
    this.alertService.escalateAlert(this.alertaSeleccionada.id, this.comentarioAccion).subscribe({
      next: (response: any) => {
        console.log('✅ Alerta escalada exitosamente:', response);
        
        // Actualizar el estado en la lista local
        const alertaIndex = this.alertas.findIndex(a => a.id === this.alertaSeleccionada!.id);
        if (alertaIndex !== -1) {
          this.alertas[alertaIndex].estado = 'escalada';
        }

        this.loadingService.hide();
        this.toastService.showSuccess('Alerta escalada exitosamente');
        this.cerrarModalGestion();

        // Actualizar resumen sin recargar toda la página
        this.cargarResumenCompleto();
      },
      error: (error: any) => {
        console.error('❌ Error al escalar alerta:', error);
        this.loadingService.hide();
        this.toastService.showError(error.message || 'Error al escalar la alerta');
      }
    });
  }

  /**
   * Ejecutar resolver alerta
   */
  private ejecutarResolverAlerta(): void {
    if (!this.alertaSeleccionada) return;

    // Validar que se proporcione la justificación (requerida)
    if (!this.justificacionResolucion || this.justificacionResolucion.trim().length === 0) {
      this.toastService.showError('La justificación de resolución es obligatoria');
      return;
    }

    this.loadingService.show('Resolviendo alerta...');

    // Llamada real al backend
    this.alertService.resolveAlert(this.alertaSeleccionada.id, this.justificacionResolucion, this.accionCorrectiva).subscribe({
      next: (response: any) => {
        console.log('✅ Alerta resuelta exitosamente:', response);
        
        // Remover de la lista de alertas activas
        this.alertas = this.alertas.filter(a => a.id !== this.alertaSeleccionada!.id);
        this.alertasBackend = this.alertasBackend.filter(a => a.id !== this.alertaSeleccionada!.id);

        // Actualizar el total de alertas
        this.totalAlertas = Math.max(0, this.totalAlertas - 1);

        this.loadingService.hide();
        this.toastService.showSuccess('Alerta resuelta exitosamente');
        this.cerrarModalGestion();

        // Actualizar resumen inmediatamente
        this.cargarResumenCompleto();
      },
      error: (error: any) => {
        console.error('❌ Error al resolver alerta:', error);
        this.loadingService.hide();
        this.toastService.showError(error.message || 'Error al resolver la alerta');
      }
    });
  }
}
