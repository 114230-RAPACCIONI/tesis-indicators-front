import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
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
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  filtrosForm = new FormGroup({
    severidad: new FormControl<string>(''),
    area: new FormControl<string>(''),
    indicador: new FormControl<string>(''),
    estado: new FormControl<string>('')
  });

  alertas: Alerta[] = [];
  resumenAlertas: ResumenAlertas | null = null;
  paginaActual = 1;
  totalPaginas = 1;
  alertasPorPagina = 10;

  ngOnInit(): void {
    this.cargarAlertas();
  }

  cargarAlertas(): void {
    this.loadingService.show('Cargando alertas activas...');

    // Simular carga de datos (aquí iría la llamada real al servicio)
    setTimeout(() => {
      this.loadingService.hide();
      this.alertas = this.generarAlertasSimuladas();
      this.calcularResumen();
      this.calcularPaginacion();
      this.toastService.showSuccess('Alertas cargadas exitosamente');
    }, 2000);
  }

  aplicarFiltros(): void {
    this.loadingService.show('Aplicando filtros...');

    setTimeout(() => {
      this.loadingService.hide();
      // Aquí se aplicarían los filtros reales
      this.toastService.showSuccess('Filtros aplicados');
    }, 1000);
  }

  limpiarFiltros(): void {
    this.filtrosForm.reset();
    this.cargarAlertas();
    this.toastService.showSuccess('Filtros limpiados');
  }

  actualizarAlertas(): void {
    this.cargarAlertas();
  }

  exportarAlertas(): void {
    this.loadingService.show('Exportando alertas...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Alertas exportadas exitosamente');
    }, 2000);
  }

  resolverTodas(): void {
    if (this.alertas.length === 0) {
      this.toastService.showError('No hay alertas para resolver');
      return;
    }

    this.loadingService.show('Resolviendo todas las alertas...');

    setTimeout(() => {
      this.loadingService.hide();
      this.alertas = [];
      this.calcularResumen();
      this.toastService.showSuccess('Todas las alertas han sido resueltas');
    }, 2000);
  }

  verDetalles(alerta: Alerta): void {
    // Aquí se abriría un modal con los detalles completos
    this.toastService.showSuccess(`Viendo detalles de: ${alerta.titulo}`);
  }

  marcarEnRevision(alerta: Alerta): void {
    this.loadingService.show('Marcando alerta en revisión...');

    setTimeout(() => {
      this.loadingService.hide();
      alerta.estado = 'en_revision';
      this.toastService.showSuccess('Alerta marcada como "En Revisión"');
    }, 1000);
  }

  escalarAlerta(alerta: Alerta): void {
    this.loadingService.show('Escalando alerta...');

    setTimeout(() => {
      this.loadingService.hide();
      alerta.estado = 'escalada';
      this.toastService.showSuccess('Alerta escalada exitosamente');
    }, 1000);
  }

  resolverAlerta(alerta: Alerta): void {
    this.loadingService.show('Resolviendo alerta...');

    setTimeout(() => {
      this.loadingService.hide();
      this.alertas = this.alertas.filter(a => a.id !== alerta.id);
      this.calcularResumen();
      this.toastService.showSuccess('Alerta resuelta exitosamente');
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

  private generarAlertasSimuladas(): Alerta[] {
    const alertas: Alerta[] = [
      {
        id: 1,
        titulo: 'Tasa de Cesáreas Crítica',
        descripcion: 'La tasa de cesáreas ha superado el umbral crítico del 30% establecido por la OMS',
        severidad: 'critica',
        estado: 'activa',
        fechaCreacion: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 horas atrás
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
        fechaCreacion: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 horas atrás
        indicador: 'Ocupación UCI',
        area: 'UCI Neonatal',
        valorActual: 95.0,
        umbral: 90.0,
        recomendaciones: [
          'Evaluar la necesidad de expandir la capacidad',
          'Optimizar la gestión de camas',
          'Coordinar con otros centros si es necesario'
        ]
      },
      {
        id: 3,
        titulo: 'Mortalidad Materna Elevada',
        descripcion: 'Se ha detectado un incremento en la mortalidad materna del último trimestre',
        severidad: 'alta',
        estado: 'activa',
        fechaCreacion: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 horas atrás
        indicador: 'Mortalidad Materna',
        area: 'Maternidad',
        valorActual: 180.0,
        umbral: 150.0,
        recomendaciones: [
          'Revisar protocolos de atención obstétrica',
          'Implementar medidas de seguridad adicionales',
          'Capacitar al personal en emergencias obstétricas'
        ]
      },
      {
        id: 4,
        titulo: 'Tasa de Infección Hospitalaria',
        descripcion: 'La tasa de infecciones nosocomiales ha superado el umbral establecido',
        severidad: 'media',
        estado: 'activa',
        fechaCreacion: new Date(Date.now() - 8 * 60 * 60 * 1000), // 8 horas atrás
        indicador: 'Tasa de Infección',
        area: 'Quirúrgico',
        valorActual: 6.5,
        umbral: 5.0,
        recomendaciones: [
          'Reforzar protocolos de higiene',
          'Revisar procedimientos de esterilización',
          'Capacitar al personal en prevención de infecciones'
        ]
      },
      {
        id: 5,
        titulo: 'Tiempo de Estancia Prolongado',
        descripcion: 'El tiempo promedio de estancia ha aumentado significativamente',
        severidad: 'media',
        estado: 'escalada',
        fechaCreacion: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 horas atrás
        indicador: 'Tiempo de Estancia',
        area: 'Neonatología',
        valorActual: 4.2,
        umbral: 3.5,
        recomendaciones: [
          'Optimizar procesos de alta',
          'Revisar criterios de hospitalización',
          'Mejorar la coordinación entre servicios'
        ]
      },
      {
        id: 6,
        titulo: 'Satisfacción del Paciente Baja',
        descripcion: 'Los índices de satisfacción han caído por debajo del estándar mínimo',
        severidad: 'baja',
        estado: 'activa',
        fechaCreacion: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 horas atrás
        indicador: 'Satisfacción del Paciente',
        area: 'Ambulatorio',
        valorActual: 75.0,
        umbral: 80.0,
        recomendaciones: [
          'Mejorar la atención al paciente',
          'Reducir tiempos de espera',
          'Implementar encuestas de satisfacción'
        ]
      }
    ];

    return alertas;
  }

  private calcularResumen(): void {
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
  }

  private calcularPaginacion(): void {
    this.totalPaginas = Math.ceil(this.alertas.length / this.alertasPorPagina);
    this.paginaActual = 1;
  }
}
