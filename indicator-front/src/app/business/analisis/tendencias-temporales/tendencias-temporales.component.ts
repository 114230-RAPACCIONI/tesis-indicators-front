import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { TrendsService, TrendAnalysisRequest, TrendAnalysis } from '../../../core/services/trends.service';
import { AreaService } from '../../../core/services/area.service';
import { IndicatorService } from '../../../core/services/indicator.service';
import { AreaDto } from '../../../core/models/area.model';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { ChartData, ChartOptions } from 'chart.js';

interface PuntoInflexion {
  fecha: string;
  valor: number;
  descripcion: string;
}

interface Estacionalidad {
  patron: string;
  fuerza: string;
  periodo: string;
}

interface Prediccion {
  proximoValor: number;
  intervaloConfianza: string;
  fechaEstimada: string;
}

interface Recomendacion {
  titulo: string;
  descripcion: string;
  prioridad: 'alta' | 'media' | 'baja';
}

interface ResultadosTendencias {
  tendenciaGeneral: 'ascendente' | 'descendente' | 'estable';
  descripcionTendencia: string;
  velocidadCambio: number;
  confianza: number;
  puntosInflexion: PuntoInflexion[];
  estacionalidad?: Estacionalidad;
  prediccion?: Prediccion;
  recomendaciones: Recomendacion[];
}

@Component({
  selector: 'app-tendencias-temporales',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BarChartComponent],
  templateUrl: './tendencias-temporales.component.html',
  styleUrls: ['./tendencias-temporales.component.css']
})
export class TendenciasTemporalesComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private trendsService = inject(TrendsService);
  private areaService = inject(AreaService);
  private indicatorService = inject(IndicatorService);

  configForm = new FormGroup({
    area: new FormControl<string>('', [Validators.required]),
    indicador: new FormControl<string>('', [Validators.required]),
    periodo: new FormControl<string>('12', [Validators.required]),
    tipoTendencia: new FormControl<string>('completo', [Validators.required])
  });

  areas: AreaDto[] = [];
  indicadores: IndicatorDto[] = [];

  resultados: ResultadosTendencias | null = null;
  chartData: ChartData<'bar'> | null = null;
  chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  ngOnInit(): void {
    this.cargarAreas();
    
    // Cuando se selecciona un área, cargar los indicadores de esa área
    this.configForm.get('area')?.valueChanges.subscribe(areaId => {
      if (areaId) {
        this.cargarIndicadoresPorArea(areaId);
        // Limpiar el indicador seleccionado cuando cambia el área
        this.configForm.get('indicador')?.setValue('');
      } else {
        this.indicadores = [];
        this.configForm.get('indicador')?.setValue('');
      }
    });
  }

  private cargarAreas(): void {
    this.areaService.getAllAreas().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.areas = response.data;
        }
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
        this.toastService.showError('Error al cargar las áreas');
      }
    });
  }

  private cargarIndicadoresPorArea(areaId: string): void {
    this.indicatorService.getAllIndicators().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Filtrar indicadores por el área seleccionada y que estén activos
          const areaIdNum = parseInt(areaId);
          this.indicadores = response.data.filter(ind => 
            ind.area?.id === areaIdNum && ind.isActive !== false
          );
        }
      },
      error: (error) => {
        console.error('Error al cargar indicadores:', error);
        this.toastService.showError('Error al cargar los indicadores');
        this.indicadores = [];
      }
    });
  }

  analizarTendencias(): void {
    if (this.configForm.invalid) return;

    

    // Llamada real al servicio del backend
    const config = this.configForm.value;
    const request: TrendAnalysisRequest = {
      indicatorId: parseInt(config.indicador!),
      period: config.periodo!,
      areaId: config.area ? parseInt(config.area) : undefined,
      analysisType: config.tipoTendencia!
    };

    // Llamada real al servicio de tendencias
    this.trendsService.analyzeTrends(request).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.resultados = this.mapearResultadosServidor(response.data);
          this.crearGraficoTendencias();
          this.toastService.showSuccess('Análisis de tendencias completado exitosamente');
        } else {
          throw new Error(response.message || 'Error en el análisis de tendencias');
        }
        
      },
      error: (error) => {
        console.error('Error en análisis de tendencias:', error);
        this.toastService.showError('Error al analizar tendencias. Usando datos simulados.');
        
        // Fallback a datos simulados
        this.resultados = this.generarResultadosSimulados();
        this.crearGraficoTendencias();
        
      }
    });
  }

  limpiarConfiguracion(): void {
    this.configForm.reset({
      area: '',
      indicador: '',
      periodo: '12',
      tipoTendencia: 'completo'
    });
    this.indicadores = [];
    this.resultados = null;
    this.chartData = null;
  }

  private generarResultadosSimulados(): ResultadosTendencias {
    const indicadorId = this.configForm.value.indicador;
    const periodo = parseInt(this.configForm.value.periodo!);
    
    // Generar datos simulados basados en el indicador seleccionado
    const datos = this.generarDatosSimulados(indicadorId!, periodo);
    
    // Calcular tendencia general
    const tendenciaGeneral = this.calcularTendenciaGeneral(datos);
    const velocidadCambio = this.calcularVelocidadCambio(datos);
    const confianza = this.calcularConfianza(datos);
    
    // Generar puntos de inflexión
    const puntosInflexion = this.generarPuntosInflexion(datos, indicadorId!);
    
    // Generar estacionalidad (solo para análisis completo)
    const estacionalidad = this.configForm.value.tipoTendencia === 'completo' || 
                          this.configForm.value.tipoTendencia === 'estacional' 
                          ? this.generarEstacionalidad(indicadorId!) : undefined;
    
    // Generar predicción (solo para análisis completo o predicción)
    const prediccion = this.configForm.value.tipoTendencia === 'completo' || 
                      this.configForm.value.tipoTendencia === 'prediccion'
                      ? this.generarPrediccion(datos, indicadorId!) : undefined;
    
    // Generar recomendaciones
    const recomendaciones = this.generarRecomendaciones(tendenciaGeneral, velocidadCambio, indicadorId!);
    
    return {
      tendenciaGeneral,
      descripcionTendencia: this.generarDescripcionTendencia(tendenciaGeneral, velocidadCambio, indicadorId!),
      velocidadCambio,
      confianza,
      puntosInflexion,
      estacionalidad,
      prediccion,
      recomendaciones
    };
  }

  private generarDatosSimulados(indicadorId: string, periodo: number): number[] {
    const datos: number[] = [];
    let valorBase = 0;
    let tendencia = 0;
    
    // Obtener el indicador para determinar valores base
    const indicador = this.indicadores.find(ind => ind.id?.toString() === indicadorId);
    const nombreIndicador = indicador?.name?.toLowerCase() || '';
    
    // Configurar valores base según el nombre del indicador
    if (nombreIndicador.includes('cesárea') || nombreIndicador.includes('cesarea')) {
      valorBase = 25;
      tendencia = -0.5; // Tendencia decreciente
    } else if (nombreIndicador.includes('mortalidad')) {
      valorBase = 150;
      tendencia = -2; // Tendencia decreciente
    } else if (nombreIndicador.includes('ocupación') || nombreIndicador.includes('ocupacion')) {
      valorBase = 75;
      tendencia = 0.3; // Tendencia creciente
    } else if (nombreIndicador.includes('infección') || nombreIndicador.includes('infeccion')) {
      valorBase = 5;
      tendencia = -0.1; // Tendencia decreciente
    } else if (nombreIndicador.includes('tiempo') || nombreIndicador.includes('estancia')) {
      valorBase = 3.5;
      tendencia = -0.05; // Tendencia decreciente
    } else {
      // Valores por defecto
      valorBase = 50;
      tendencia = 0;
    }
    
    // Generar datos con tendencia y ruido
    for (let i = 0; i < periodo; i++) {
      const valor = valorBase + (tendencia * i) + (Math.random() - 0.5) * 5;
      datos.push(Math.max(0, valor));
    }
    
    return datos;
  }

  private calcularTendenciaGeneral(datos: number[]): 'ascendente' | 'descendente' | 'estable' {
    const n = datos.length;
    const indices = Array.from({length: n}, (_, i) => i);
    
    const sumX = indices.reduce((sum, x) => sum + x, 0);
    const sumY = datos.reduce((sum, y) => sum + y, 0);
    const sumXY = indices.reduce((sum, x, i) => sum + x * datos[i], 0);
    const sumX2 = indices.reduce((sum, x) => sum + x * x, 0);
    
    const pendiente = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    if (Math.abs(pendiente) < 0.1) return 'estable';
    return pendiente > 0 ? 'ascendente' : 'descendente';
  }

  private calcularVelocidadCambio(datos: number[]): number {
    const primerValor = datos[0];
    const ultimoValor = datos[datos.length - 1];
    return ((ultimoValor - primerValor) / primerValor) * 100;
  }

  private calcularConfianza(datos: number[]): number {
    // Calcular R² como medida de confianza
    const n = datos.length;
    const indices = Array.from({length: n}, (_, i) => i);
    
    const sumX = indices.reduce((sum, x) => sum + x, 0);
    const sumY = datos.reduce((sum, y) => sum + y, 0);
    const sumXY = indices.reduce((sum, x, i) => sum + x * datos[i], 0);
    const sumX2 = indices.reduce((sum, x) => sum + x * x, 0);
    const sumY2 = datos.reduce((sum, y) => sum + y * y, 0);
    
    const r = (n * sumXY - sumX * sumY) / Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    const r2 = r * r;
    
    return Math.max(60, Math.min(95, r2 * 100)); // Mínimo 60%, máximo 95%
  }

  private generarPuntosInflexion(datos: number[], indicadorId: string): PuntoInflexion[] {
    const puntos: PuntoInflexion[] = [];
    const fechas = this.generarFechas(datos.length);
    
    // Buscar puntos donde la tendencia cambia significativamente
    for (let i = 2; i < datos.length - 2; i++) {
      const anterior = datos[i - 1];
      const actual = datos[i];
      const siguiente = datos[i + 1];
      
      // Detectar cambios bruscos
      const cambioAnterior = actual - anterior;
      const cambioSiguiente = siguiente - actual;
      
      if (Math.abs(cambioAnterior) > 2 && Math.sign(cambioAnterior) !== Math.sign(cambioSiguiente)) {
        puntos.push({
          fecha: fechas[i],
          valor: actual,
          descripcion: this.generarDescripcionPuntoInflexion(indicadorId, cambioAnterior, cambioSiguiente)
        });
      }
    }
    
    return puntos.slice(0, 3); // Máximo 3 puntos
  }

  private generarEstacionalidad(indicadorId: string): Estacionalidad {
    // Obtener el indicador para determinar el patrón
    const indicador = this.indicadores.find(ind => ind.id?.toString() === indicadorId);
    const nombreIndicador = indicador?.name?.toLowerCase() || '';
    
    // Patrones basados en el nombre del indicador
    if (nombreIndicador.includes('cesárea') || nombreIndicador.includes('cesarea')) {
      return { patron: 'Mensual', fuerza: 'Moderada', periodo: '12 meses' };
    } else if (nombreIndicador.includes('mortalidad')) {
      return { patron: 'Trimestral', fuerza: 'Débil', periodo: '4 trimestres' };
    } else if (nombreIndicador.includes('ocupación') || nombreIndicador.includes('ocupacion')) {
      return { patron: 'Semanal', fuerza: 'Fuerte', periodo: '52 semanas' };
    } else if (nombreIndicador.includes('infección') || nombreIndicador.includes('infeccion')) {
      return { patron: 'Mensual', fuerza: 'Moderada', periodo: '12 meses' };
    } else if (nombreIndicador.includes('tiempo') || nombreIndicador.includes('estancia')) {
      return { patron: 'Bimestral', fuerza: 'Débil', periodo: '6 bimestres' };
    }
    
    return { patron: 'No detectado', fuerza: 'N/A', periodo: 'N/A' };
  }

  private generarPrediccion(datos: number[], indicadorId: string): Prediccion {
    const ultimoValor = datos[datos.length - 1];
    const tendencia = this.calcularTendenciaGeneral(datos);
    
    let proximoValor = ultimoValor;
    if (tendencia === 'ascendente') {
      proximoValor = ultimoValor * 1.02; // 2% de incremento
    } else if (tendencia === 'descendente') {
      proximoValor = ultimoValor * 0.98; // 2% de decremento
    }
    
    const fechaActual = new Date();
    const fechaEstimada = new Date(fechaActual.getTime() + 30 * 24 * 60 * 60 * 1000); // +30 días
    
    return {
      proximoValor,
      intervaloConfianza: `${(proximoValor * 0.95).toFixed(2)} - ${(proximoValor * 1.05).toFixed(2)}`,
      fechaEstimada: fechaEstimada.toLocaleDateString('es-ES')
    };
  }

  private generarRecomendaciones(tendencia: string, velocidadCambio: number, indicadorId: string): Recomendacion[] {
    const recomendaciones: Recomendacion[] = [];
    
    // Recomendaciones basadas en la tendencia
    if (tendencia === 'ascendente' && velocidadCambio > 10) {
      recomendaciones.push({
        titulo: 'Tendencia Creciente Significativa',
        descripcion: 'El indicador muestra un crecimiento acelerado. Revisar protocolos y medidas de control.',
        prioridad: 'alta'
      });
    } else if (tendencia === 'descendente' && velocidadCambio < -10) {
      recomendaciones.push({
        titulo: 'Mejora Significativa',
        descripcion: 'Excelente progreso en la reducción del indicador. Mantener las medidas implementadas.',
        prioridad: 'baja'
      });
    }
    
    // Obtener el indicador para recomendaciones específicas
    const indicador = this.indicadores.find(ind => ind.id?.toString() === indicadorId);
    const nombreIndicador = indicador?.name?.toLowerCase() || '';
    
    // Recomendaciones específicas por tipo de indicador
    if (nombreIndicador.includes('cesárea') || nombreIndicador.includes('cesarea')) {
      if (tendencia === 'ascendente') {
        recomendaciones.push({
          titulo: 'Revisar Protocolos de Parto',
          descripcion: 'Evaluar criterios de indicación de cesáreas y promover partos vaginales cuando sea seguro.',
          prioridad: 'media'
        });
      }
    } else if (nombreIndicador.includes('mortalidad')) {
      if (tendencia === 'ascendente') {
        recomendaciones.push({
          titulo: 'Urgente: Revisión de Protocolos',
          descripcion: 'Implementar medidas inmediatas para reducir la mortalidad materna.',
          prioridad: 'alta'
        });
      }
    } else if (nombreIndicador.includes('ocupación') || nombreIndicador.includes('ocupacion')) {
      if (tendencia === 'ascendente') {
        recomendaciones.push({
          titulo: 'Capacidad UCI',
          descripcion: 'Evaluar la necesidad de expandir la capacidad de UCI neonatal.',
          prioridad: 'media'
        });
      }
    }
    
    return recomendaciones;
  }

  private generarDescripcionTendencia(tendencia: string, velocidadCambio: number, indicadorId: string): string {
    const indicador = this.indicadores.find(ind => ind.id?.toString() === indicadorId);
    const nombre = indicador?.name || `Indicador ${indicadorId}`;
    
    if (tendencia === 'ascendente') {
      return `La ${nombre} muestra una tendencia creciente del ${Math.abs(velocidadCambio).toFixed(1)}% en el período analizado.`;
    } else if (tendencia === 'descendente') {
      return `La ${nombre} muestra una tendencia decreciente del ${Math.abs(velocidadCambio).toFixed(1)}% en el período analizado.`;
    } else {
      return `La ${nombre} se mantiene estable con variaciones mínimas del ${Math.abs(velocidadCambio).toFixed(1)}%.`;
    }
  }

  private generarDescripcionPuntoInflexion(indicadorId: string, cambioAnterior: number, cambioSiguiente: number): string {
    if (cambioAnterior > 0 && cambioSiguiente < 0) {
      return 'Pico máximo detectado';
    } else if (cambioAnterior < 0 && cambioSiguiente > 0) {
      return 'Valle mínimo detectado';
    } else if (cambioAnterior > 0 && cambioSiguiente > 0) {
      return 'Aceleración de la tendencia';
    } else {
      return 'Desaceleración de la tendencia';
    }
  }

  private generarFechas(cantidad: number): string[] {
    const fechas: string[] = [];
    const fechaActual = new Date();
    
    for (let i = cantidad - 1; i >= 0; i--) {
      const fecha = new Date(fechaActual.getTime() - i * 30 * 24 * 60 * 60 * 1000);
      fechas.push(fecha.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' }));
    }
    
    return fechas;
  }

  private crearGraficoTendencias(): void {
    const indicadorId = this.configForm.value.indicador!;
    const periodo = parseInt(this.configForm.value.periodo!);
    const datos = this.generarDatosSimulados(indicadorId, periodo);
    const fechas = this.generarFechas(periodo);
    
    this.chartData = {
      labels: fechas,
      datasets: [
        {
          label: this.obtenerNombreIndicador(indicadorId),
          data: datos,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        }
      ]
    };
  }

  private obtenerNombreIndicador(indicadorId: string): string {
    const indicador = this.indicadores.find(ind => ind.id?.toString() === indicadorId);
    return indicador ? indicador.name : `Indicador ${indicadorId}`;
  }

  // =================== MÉTODOS AUXILIARES PARA INTEGRACIÓN REAL ===================


  private mapearResultadosServidor(data: TrendAnalysis): any {
    return {
      indicador: data.indicator,
      periodo: data.period,
      area: data.area || 'Todas las áreas',
      tendencia: data.trend,
      fuerza: data.strength,
      pendiente: data.slope,
      rCuadrado: data.rSquared,
      datos: data.data.map(point => ({
        fecha: point.date,
        valor: point.value,
        predicho: point.predicted,
        confianza: point.confidence
      })),
      estacionalidad: data.seasonality ? {
        patron: data.seasonality.pattern,
        fuerza: data.seasonality.strength,
        periodo: data.seasonality.period
      } : null,
      puntosInflexion: data.inflectionPoints.map(point => ({
        fecha: point.date,
        valor: point.value,
        descripcion: point.description
      })),
      predicciones: data.predictions.map(pred => ({
        fecha: pred.date,
        valor: pred.value,
        confianza: pred.confidence
      })),
      recomendaciones: data.recommendations.map(rec => ({
        prioridad: rec.priority,
        descripcion: rec.description,
        acciones: rec.actions
      }))
    };
  }
}
