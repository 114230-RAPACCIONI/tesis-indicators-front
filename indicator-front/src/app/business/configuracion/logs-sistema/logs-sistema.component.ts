import { Component, inject, OnInit, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Chart, ChartConfiguration } from 'chart.js';

interface LogEntry {
  id: string;
  timestamp: Date;
  nivel: string;
  modulo: string;
  usuario?: string;
  ip?: string;
  accion?: string;
  mensaje: string;
  detalles?: string;
  mostrarDetalles?: boolean;
}

interface UsuarioActivo {
  nombre: string;
  acciones: number;
  porcentaje: number;
}

interface AlertaSeguridad {
  id: string;
  tipo: string;
  titulo: string;
  descripcion: string;
  tiempo: string;
}

@Component({
  selector: 'app-logs-sistema',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './logs-sistema.component.html',
  styleUrls: ['./logs-sistema.component.css']
})
export class LogsSistemaComponent implements OnInit, AfterViewInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  @ViewChild('erroresChart') erroresChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('actividadChart') actividadChartRef!: ElementRef<HTMLCanvasElement>;

  // Formularios
  filtrosForm!: FormGroup;

  // Estados
  aplicandoFiltros = false;
  refrescando = false;
  vistaActual = 'tabla';

  // Datos
  logs: LogEntry[] = [];
  logsFiltrados: LogEntry[] = [];
  totalLogs = 0;
  paginaActual = 1;
  totalPaginas = 1;
  elementosPorPagina = 50;

  // Análisis
  usuariosActivos: UsuarioActivo[] = [];
  alertasSeguridad: AlertaSeguridad[] = [];

  // Charts
  private erroresChart?: Chart;
  private actividadChart?: Chart;

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarLogs();
    this.cargarAnalisis();
  }

  ngAfterViewInit(): void {
    this.inicializarCharts();
  }

  private inicializarFormularios(): void {
    this.filtrosForm = this.fb.group({
      nivelLog: [''],
      moduloLog: [''],
      usuarioLog: [''],
      ipLog: [''],
      fechaInicio: [''],
      fechaFin: [''],
      mensajeLog: [''],
      accionLog: ['']
    });
  }

  private cargarLogs(): void {
    // Simular carga de logs desde el backend
    this.logs = [
      {
        id: '1',
        timestamp: new Date('2024-01-15T14:30:00'),
        nivel: 'info',
        modulo: 'auth',
        usuario: 'admin',
        ip: '192.168.1.100',
        accion: 'login',
        mensaje: 'Usuario admin inició sesión exitosamente'
      },
      {
        id: '2',
        timestamp: new Date('2024-01-15T14:25:00'),
        nivel: 'warning',
        modulo: 'indicadores',
        usuario: 'usuario1',
        ip: '192.168.1.101',
        accion: 'update',
        mensaje: 'Intento de actualización de indicador sin permisos',
        detalles: 'Usuario intentó modificar indicador ID: 123 sin permisos de escritura'
      },
      {
        id: '3',
        timestamp: new Date('2024-01-15T14:20:00'),
        nivel: 'error',
        modulo: 'sistema',
        usuario: 'sistema',
        ip: '127.0.0.1',
        accion: 'backup',
        mensaje: 'Error en proceso de backup automático',
        detalles: 'Error de conexión a la base de datos durante el proceso de backup'
      },
      {
        id: '4',
        timestamp: new Date('2024-01-15T14:15:00'),
        nivel: 'critical',
        modulo: 'sistema',
        usuario: 'sistema',
        ip: '127.0.0.1',
        accion: 'database',
        mensaje: 'Error crítico en conexión a base de datos',
        detalles: 'Timeout en conexión a SQL Server después de 30 segundos'
      },
      {
        id: '5',
        timestamp: new Date('2024-01-15T14:10:00'),
        nivel: 'info',
        modulo: 'usuarios',
        usuario: 'admin',
        ip: '192.168.1.100',
        accion: 'create',
        mensaje: 'Nuevo usuario creado: juan.perez'
      },
      {
        id: '6',
        timestamp: new Date('2024-01-15T14:05:00'),
        nivel: 'info',
        modulo: 'alertas',
        usuario: 'sistema',
        ip: '127.0.0.1',
        accion: 'notification',
        mensaje: 'Alerta enviada por email a admin@hospital.com'
      },
      {
        id: '7',
        timestamp: new Date('2024-01-15T14:00:00'),
        nivel: 'warning',
        modulo: 'backup',
        usuario: 'sistema',
        ip: '127.0.0.1',
        accion: 'backup',
        mensaje: 'Backup completado con advertencias',
        detalles: 'Algunos archivos temporales no pudieron ser incluidos en el backup'
      },
      {
        id: '8',
        timestamp: new Date('2024-01-15T13:55:00'),
        nivel: 'info',
        modulo: 'indicadores',
        usuario: 'maria.garcia',
        ip: '192.168.1.102',
        accion: 'export',
        mensaje: 'Reporte de indicadores exportado a Excel'
      }
    ];

    this.totalLogs = this.logs.length;
    this.logsFiltrados = [...this.logs];
    this.calcularPaginacion();
  }

  private cargarAnalisis(): void {
    // Simular datos de análisis
    this.usuariosActivos = [
      { nombre: 'admin', acciones: 45, porcentaje: 100 },
      { nombre: 'maria.garcia', acciones: 32, porcentaje: 71 },
      { nombre: 'juan.perez', acciones: 28, porcentaje: 62 },
      { nombre: 'ana.lopez', acciones: 15, porcentaje: 33 },
      { nombre: 'carlos.rodriguez', acciones: 12, porcentaje: 27 }
    ];

    this.alertasSeguridad = [
      {
        id: '1',
        tipo: 'warning',
        titulo: 'Múltiples intentos de login',
        descripcion: 'Usuario juan.perez con 5 intentos fallidos',
        tiempo: 'Hace 10 minutos'
      },
      {
        id: '2',
        tipo: 'error',
        titulo: 'Acceso no autorizado',
        descripcion: 'Intento de acceso a área restringida',
        tiempo: 'Hace 25 minutos'
      },
      {
        id: '3',
        tipo: 'critical',
        titulo: 'Error de base de datos',
        descripcion: 'Conexión perdida con SQL Server',
        tiempo: 'Hace 1 hora'
      }
    ];
  }

  private inicializarCharts(): void {
    this.inicializarErroresChart();
    this.inicializarActividadChart();
  }

  private inicializarErroresChart(): void {
    const ctx = this.erroresChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.erroresChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Autenticación', 'Indicadores', 'Usuarios', 'Alertas', 'Backup', 'Sistema'],
        datasets: [{
          data: [2, 5, 1, 3, 2, 8],
          backgroundColor: [
            '#3b82f6',
            '#10b981',
            '#f59e0b',
            '#ef4444',
            '#8b5cf6',
            '#06b6d4'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  private inicializarActividadChart(): void {
    const ctx = this.actividadChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    this.actividadChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
        datasets: [{
          label: 'Actividad',
          data: [5, 2, 15, 25, 30, 18],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    });
  }

  aplicarFiltros(): void {
    this.aplicandoFiltros = true;
    this.loadingService.show('Aplicando filtros...');

    setTimeout(() => {
      const filtros = this.filtrosForm.value;
      let filtrados = [...this.logs];

      if (filtros.nivelLog) {
        filtrados = filtrados.filter(log => log.nivel === filtros.nivelLog);
      }

      if (filtros.moduloLog) {
        filtrados = filtrados.filter(log => log.modulo === filtros.moduloLog);
      }

      if (filtros.usuarioLog) {
        filtrados = filtrados.filter(log => 
          log.usuario?.toLowerCase().includes(filtros.usuarioLog.toLowerCase())
        );
      }

      if (filtros.ipLog) {
        filtrados = filtrados.filter(log => 
          log.ip?.includes(filtros.ipLog)
        );
      }

      if (filtros.mensajeLog) {
        filtrados = filtrados.filter(log => 
          log.mensaje.toLowerCase().includes(filtros.mensajeLog.toLowerCase())
        );
      }

      if (filtros.accionLog) {
        filtrados = filtrados.filter(log => log.accion === filtros.accionLog);
      }

      if (filtros.fechaInicio) {
        const fechaInicio = new Date(filtros.fechaInicio);
        filtrados = filtrados.filter(log => log.timestamp >= fechaInicio);
      }

      if (filtros.fechaFin) {
        const fechaFin = new Date(filtros.fechaFin);
        filtrados = filtrados.filter(log => log.timestamp <= fechaFin);
      }

      this.logsFiltrados = filtrados;
      this.paginaActual = 1;
      this.calcularPaginacion();

      this.loadingService.hide();
      this.aplicandoFiltros = false;
      this.toastService.showSuccess(`Filtros aplicados: ${filtrados.length} registros encontrados`);
    }, 1000);
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset();
    this.logsFiltrados = [...this.logs];
    this.paginaActual = 1;
    this.calcularPaginacion();
    this.toastService.showSuccess('Filtros limpiados');
  }

  refrescarLogs(): void {
    this.refrescando = true;
    this.loadingService.show('Actualizando logs...');

    setTimeout(() => {
      this.cargarLogs();
      this.loadingService.hide();
      this.refrescando = false;
      this.toastService.showSuccess('Logs actualizados');
    }, 1500);
  }

  exportarLogs(): void {
    this.loadingService.show('Exportando logs...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Logs exportados exitosamente');
    }, 2000);
  }

  cambiarVista(): void {
    // La vista se cambia automáticamente por el ngIf en el template
  }

  toggleDetalles(log: LogEntry): void {
    log.mostrarDetalles = !log.mostrarDetalles;
  }

  verDetallesCompletos(log: LogEntry): void {
    // Aquí se podría abrir un modal con detalles completos
    this.toastService.showSuccess(`Mostrando detalles completos de log ${log.id}`);
  }

  copiarLog(log: LogEntry): void {
    const logText = `[${log.timestamp.toISOString()}] ${log.nivel.toUpperCase()} - ${log.modulo}: ${log.mensaje}`;
    navigator.clipboard.writeText(logText).then(() => {
      this.toastService.showSuccess('Log copiado al portapapeles');
    });
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.calcularPaginacion();
  }

  private calcularPaginacion(): void {
    this.totalPaginas = Math.ceil(this.logsFiltrados.length / this.elementosPorPagina);
    this.paginaActual = Math.min(this.paginaActual, this.totalPaginas);
    
    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    const fin = inicio + this.elementosPorPagina;
    this.logsFiltrados = this.logsFiltrados.slice(inicio, fin);
  }

  getLogRowClass(nivel: string): string {
    const clases = {
      'info': 'log-row-info',
      'warning': 'log-row-warning',
      'error': 'log-row-error',
      'critical': 'log-row-critical',
      'debug': 'log-row-debug'
    };
    return clases[nivel as keyof typeof clases] || '';
  }

  getLogLevelClass(nivel: string): string {
    const clases = {
      'info': 'log-level-info',
      'warning': 'log-level-warning',
      'error': 'log-level-error',
      'critical': 'log-level-critical',
      'debug': 'log-level-debug'
    };
    return clases[nivel as keyof typeof clases] || 'log-level-default';
  }

  getLogLevelIcon(nivel: string): string {
    const iconos = {
      'info': 'bi-info-circle-fill',
      'warning': 'bi-exclamation-triangle-fill',
      'error': 'bi-x-circle-fill',
      'critical': 'bi-shield-exclamation-fill',
      'debug': 'bi-bug-fill'
    };
    return iconos[nivel as keyof typeof iconos] || 'bi-question-circle-fill';
  }

  getAlertaIcon(tipo: string): string {
    const iconos = {
      'warning': 'bi-exclamation-triangle-fill',
      'error': 'bi-x-circle-fill',
      'critical': 'bi-shield-exclamation-fill'
    };
    return iconos[tipo as keyof typeof iconos] || 'bi-info-circle-fill';
  }
}
