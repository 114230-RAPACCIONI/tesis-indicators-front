import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule} from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

interface AlertaHistorico {
  id: number;
  titulo: string;
  descripcion: string;
  severidad: 'critica' | 'alta' | 'media' | 'baja';
  estadoFinal: 'resuelta' | 'escalada' | 'cerrada' | 'cancelada';
  fechaCreacion: Date;
  fechaResolucion?: Date;
  tiempoResolucion?: string;
  indicador: string;
  area: string;
  valorDisparo: number;
  umbral: number;
  accionesTomadas: string[];
  comentariosResolucion?: string;
}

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
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './historial-alertas.component.html',
  styleUrls: ['./historial-alertas.component.css']
})
export class HistorialAlertasComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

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
  periodoGrafico = 'semanal';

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
    this.loadingService.show('Cargando historial de alertas...');

    // Simular carga de datos (aquí iría la llamada real al servicio)
    setTimeout(() => {
      this.loadingService.hide();
      this.historialAlertas = this.generarHistorialSimulado();
      this.calcularEstadisticas();
      this.generarDatosGrafico();
      this.calcularPaginacion();
      this.toastService.showSuccess('Historial cargado exitosamente');
    }, 2000);
  }

  aplicarFiltros(): void {
    this.loadingService.show('Aplicando filtros...');

    setTimeout(() => {
      this.loadingService.hide();
      // Aquí se aplicarían los filtros reales
      this.calcularEstadisticas();
      this.generarDatosGrafico();
      this.toastService.showSuccess('Filtros aplicados');
    }, 1000);
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset();
    this.inicializarFechas();
    this.cargarHistorial();
    this.toastService.showSuccess('Filtros limpiados');
  }

  exportarHistorial(): void {
    this.loadingService.show('Exportando historial...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Historial exportado exitosamente');
    }, 2000);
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
    this.toastService.showSuccess(`Viendo detalles de: ${alerta.titulo}`);
  }

  reproducirAlerta(alerta: AlertaHistorico): void {
    this.loadingService.show('Reproduciendo alerta...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Alerta reproducida exitosamente');
    }, 1000);
  }

  exportarAlerta(alerta: AlertaHistorico): void {
    this.loadingService.show('Exportando alerta...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Alerta exportada exitosamente');
    }, 1000);
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    // Aquí se cargarían los datos de la página específica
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

  private generarHistorialSimulado(): AlertaHistorico[] {
    const historial: AlertaHistorico[] = [
      {
        id: 1,
        titulo: 'Tasa de Cesáreas Crítica - Resuelta',
        descripcion: 'La tasa de cesáreas había superado el umbral crítico del 30%',
        severidad: 'critica',
        estadoFinal: 'resuelta',
        fechaCreacion: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 días atrás
        fechaResolucion: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 días atrás
        tiempoResolucion: '24 horas',
        indicador: 'Tasa de Cesáreas',
        area: 'Maternidad',
        valorDisparo: 35.2,
        umbral: 30.0,
        accionesTomadas: [
          'Revisión de criterios de indicación de cesáreas',
          'Implementación de protocolos de parto vaginal',
          'Capacitación del personal en técnicas de parto natural'
        ],
        comentariosResolucion: 'Se implementaron nuevos protocolos que redujeron la tasa al 28% en una semana.'
      },
      {
        id: 2,
        titulo: 'Ocupación UCI Neonatal Alta - Escalada',
        descripcion: 'La ocupación de la UCI neonatal había alcanzado el 95%',
        severidad: 'alta',
        estadoFinal: 'escalada',
        fechaCreacion: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 días atrás
        fechaResolucion: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), // 12 días atrás
        tiempoResolucion: '48 horas',
        indicador: 'Ocupación UCI',
        area: 'UCI Neonatal',
        valorDisparo: 95.0,
        umbral: 90.0,
        accionesTomadas: [
          'Evaluación de la necesidad de expandir la capacidad',
          'Optimización de la gestión de camas',
          'Coordinación con otros centros'
        ],
        comentariosResolucion: 'Se escaló al director médico para autorizar la expansión temporal.'
      },
      {
        id: 3,
        titulo: 'Mortalidad Materna Elevada - Resuelta',
        descripcion: 'Se había detectado un incremento en la mortalidad materna',
        severidad: 'alta',
        estadoFinal: 'resuelta',
        fechaCreacion: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 días atrás
        fechaResolucion: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000), // 18 días atrás
        tiempoResolucion: '72 horas',
        indicador: 'Mortalidad Materna',
        area: 'Maternidad',
        valorDisparo: 180.0,
        umbral: 150.0,
        accionesTomadas: [
          'Revisión de protocolos de atención obstétrica',
          'Implementación de medidas de seguridad adicionales',
          'Capacitación en emergencias obstétricas'
        ],
        comentariosResolucion: 'Se identificó y corrigió un problema en el protocolo de emergencias.'
      },
      {
        id: 4,
        titulo: 'Tasa de Infección Hospitalaria - Cerrada',
        descripcion: 'La tasa de infecciones nosocomiales había superado el umbral',
        severidad: 'media',
        estadoFinal: 'cerrada',
        fechaCreacion: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 días atrás
        fechaResolucion: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // 25 días atrás
        tiempoResolucion: '120 horas',
        indicador: 'Tasa de Infección',
        area: 'Quirúrgico',
        valorDisparo: 6.5,
        umbral: 5.0,
        accionesTomadas: [
          'Refuerzo de protocolos de higiene',
          'Revisión de procedimientos de esterilización',
          'Capacitación en prevención de infecciones'
        ],
        comentariosResolucion: 'Se cerró por falta de seguimiento efectivo de las medidas implementadas.'
      },
      {
        id: 5,
        titulo: 'Tiempo de Estancia Prolongado - Resuelta',
        descripcion: 'El tiempo promedio de estancia había aumentado significativamente',
        severidad: 'media',
        estadoFinal: 'resuelta',
        fechaCreacion: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000), // 35 días atrás
        fechaResolucion: new Date(Date.now() - 32 * 24 * 60 * 60 * 1000), // 32 días atrás
        tiempoResolucion: '72 horas',
        indicador: 'Tiempo de Estancia',
        area: 'Neonatología',
        valorDisparo: 4.2,
        umbral: 3.5,
        accionesTomadas: [
          'Optimización de procesos de alta',
          'Revisión de criterios de hospitalización',
          'Mejora de la coordinación entre servicios'
        ],
        comentariosResolucion: 'Se implementó un nuevo protocolo de alta que redujo el tiempo promedio.'
      },
      {
        id: 6,
        titulo: 'Satisfacción del Paciente Baja - Cancelada',
        descripcion: 'Los índices de satisfacción habían caído por debajo del estándar',
        severidad: 'baja',
        estadoFinal: 'cancelada',
        fechaCreacion: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000), // 40 días atrás
        indicador: 'Satisfacción del Paciente',
        area: 'Ambulatorio',
        valorDisparo: 75.0,
        umbral: 80.0,
        accionesTomadas: [
          'Mejora de la atención al paciente',
          'Reducción de tiempos de espera',
          'Implementación de encuestas de satisfacción'
        ],
        comentariosResolucion: 'Se canceló por considerar que el umbral era demasiado estricto.'
      }
    ];

    return historial;
  }

  private calcularEstadisticas(): void {
    const total = this.historialAlertas.length;
    const resueltas = this.historialAlertas.filter(a => a.estadoFinal === 'resuelta').length;
    const escaladas = this.historialAlertas.filter(a => a.estadoFinal === 'escalada').length;

    // Calcular área más afectada
    const areas = this.historialAlertas.reduce((acc, alerta) => {
      acc[alerta.area] = (acc[alerta.area] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const areaMasAfectada = Object.keys(areas).reduce((a, b) => areas[a] > areas[b] ? a : b);
    const alertasAreaMasAfectada = areas[areaMasAfectada];

    this.estadisticasHistorial = {
      totalAlertas: total,
      resueltas,
      escaladas,
      porcentajeResueltas: total > 0 ? Math.round((resueltas / total) * 100) : 0,
      porcentajeEscaladas: total > 0 ? Math.round((escaladas / total) * 100) : 0,
      tiempoPromedioResolucion: '36 horas',
      tendencia: 'Decreciente (-15%)',
      areaMasAfectada,
      alertasAreaMasAfectada
    };
  }

  private generarDatosGrafico(): void {
    const periodos = this.obtenerPeriodosGrafico();
    const datos = this.generarDatosSimulados(periodos.length);

    this.datosGraficoTendencias = {
      total: datos.reduce((sum, valor) => sum + valor, 0),
      periodos,
      datos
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

  private generarDatosSimulados(cantidad: number): number[] {
    const datos: number[] = [];
    for (let i = 0; i < cantidad; i++) {
      datos.push(Math.floor(Math.random() * 10) + 1);
    }
    return datos;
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
