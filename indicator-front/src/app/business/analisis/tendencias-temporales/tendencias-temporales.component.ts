import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { TrendsService, TrendAnalysisRequest, TrendAnalysis } from '../../../core/services/trends.service';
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

  configForm = new FormGroup({
    indicador: new FormControl<string>('', [Validators.required]),
    periodo: new FormControl<string>('12', [Validators.required]),
    area: new FormControl<string>(''),
    tipoTendencia: new FormControl<string>('completo', [Validators.required])
  });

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
    // Inicializar con configuración por defecto
    this.configForm.patchValue({
      indicador: 'tasa-cesareas',
      periodo: '12',
      area: '',
      tipoTendencia: 'completo'
    });
  }

  analizarTendencias(): void {
    if (this.configForm.invalid) return;

    

    // Llamada real al servicio del backend
    const config = this.configForm.value;
    const request: TrendAnalysisRequest = {
      indicatorId: this.getIndicatorId(config.indicador!),
      period: config.periodo!,
      areaId: config.area ? this.getAreaId(config.area) : undefined,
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
    this.configForm.reset();
    this.configForm.patchValue({
      periodo: '12',
      tipoTendencia: 'completo'
    });
    this.resultados = null;
    this.chartData = null;
    this.toastService.showSuccess('Configuración limpiada');
  }

  private generarResultadosSimulados(): ResultadosTendencias {
    const indicador = this.configForm.value.indicador;
    const periodo = parseInt(this.configForm.value.periodo!);
    
    // Generar datos simulados basados en el indicador seleccionado
    const datos = this.generarDatosSimulados(indicador!, periodo);
    
    // Calcular tendencia general
    const tendenciaGeneral = this.calcularTendenciaGeneral(datos);
    const velocidadCambio = this.calcularVelocidadCambio(datos);
    const confianza = this.calcularConfianza(datos);
    
    // Generar puntos de inflexión
    const puntosInflexion = this.generarPuntosInflexion(datos, indicador!);
    
    // Generar estacionalidad (solo para análisis completo)
    const estacionalidad = this.configForm.value.tipoTendencia === 'completo' || 
                          this.configForm.value.tipoTendencia === 'estacional' 
                          ? this.generarEstacionalidad(indicador!) : undefined;
    
    // Generar predicción (solo para análisis completo o predicción)
    const prediccion = this.configForm.value.tipoTendencia === 'completo' || 
                      this.configForm.value.tipoTendencia === 'prediccion'
                      ? this.generarPrediccion(datos, indicador!) : undefined;
    
    // Generar recomendaciones
    const recomendaciones = this.generarRecomendaciones(tendenciaGeneral, velocidadCambio, indicador!);
    
    return {
      tendenciaGeneral,
      descripcionTendencia: this.generarDescripcionTendencia(tendenciaGeneral, velocidadCambio, indicador!),
      velocidadCambio,
      confianza,
      puntosInflexion,
      estacionalidad,
      prediccion,
      recomendaciones
    };
  }

  private generarDatosSimulados(indicador: string, periodo: number): number[] {
    const datos: number[] = [];
    let valorBase = 0;
    let tendencia = 0;
    
    // Configurar valores base según el indicador
    switch (indicador) {
      case 'tasa-cesareas':
        valorBase = 25;
        tendencia = -0.5; // Tendencia decreciente
        break;
      case 'mortalidad-materna':
        valorBase = 150;
        tendencia = -2; // Tendencia decreciente
        break;
      case 'ocupacion-uci':
        valorBase = 75;
        tendencia = 0.3; // Tendencia creciente
        break;
      case 'tasa-infeccion':
        valorBase = 5;
        tendencia = -0.1; // Tendencia decreciente
        break;
      case 'tiempo-estancia':
        valorBase = 3.5;
        tendencia = -0.05; // Tendencia decreciente
        break;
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

  private generarPuntosInflexion(datos: number[], indicador: string): PuntoInflexion[] {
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
          descripcion: this.generarDescripcionPuntoInflexion(indicador, cambioAnterior, cambioSiguiente)
        });
      }
    }
    
    return puntos.slice(0, 3); // Máximo 3 puntos
  }

  private generarEstacionalidad(indicador: string): Estacionalidad {
    const patrones = {
      'tasa-cesareas': { patron: 'Mensual', fuerza: 'Moderada', periodo: '12 meses' },
      'mortalidad-materna': { patron: 'Trimestral', fuerza: 'Débil', periodo: '4 trimestres' },
      'ocupacion-uci': { patron: 'Semanal', fuerza: 'Fuerte', periodo: '52 semanas' },
      'tasa-infeccion': { patron: 'Mensual', fuerza: 'Moderada', periodo: '12 meses' },
      'tiempo-estancia': { patron: 'Bimestral', fuerza: 'Débil', periodo: '6 bimestres' }
    };
    
    return patrones[indicador as keyof typeof patrones] || { patron: 'No detectado', fuerza: 'N/A', periodo: 'N/A' };
  }

  private generarPrediccion(datos: number[], indicador: string): Prediccion {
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

  private generarRecomendaciones(tendencia: string, velocidadCambio: number, indicador: string): Recomendacion[] {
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
    
    // Recomendaciones específicas por indicador
    switch (indicador) {
      case 'tasa-cesareas':
        if (tendencia === 'ascendente') {
          recomendaciones.push({
            titulo: 'Revisar Protocolos de Parto',
            descripcion: 'Evaluar criterios de indicación de cesáreas y promover partos vaginales cuando sea seguro.',
            prioridad: 'media'
          });
        }
        break;
      case 'mortalidad-materna':
        if (tendencia === 'ascendente') {
          recomendaciones.push({
            titulo: 'Urgente: Revisión de Protocolos',
            descripcion: 'Implementar medidas inmediatas para reducir la mortalidad materna.',
            prioridad: 'alta'
          });
        }
        break;
      case 'ocupacion-uci':
        if (tendencia === 'ascendente') {
          recomendaciones.push({
            titulo: 'Capacidad UCI',
            descripcion: 'Evaluar la necesidad de expandir la capacidad de UCI neonatal.',
            prioridad: 'media'
          });
        }
        break;
    }
    
    return recomendaciones;
  }

  private generarDescripcionTendencia(tendencia: string, velocidadCambio: number, indicador: string): string {
    const indicadorNombres = {
      'tasa-cesareas': 'Tasa de Cesáreas',
      'mortalidad-materna': 'Mortalidad Materna',
      'ocupacion-uci': 'Ocupación UCI Neonatal',
      'tasa-infeccion': 'Tasa de Infección',
      'tiempo-estancia': 'Tiempo de Estancia'
    };
    
    const nombre = indicadorNombres[indicador as keyof typeof indicadorNombres] || indicador;
    
    if (tendencia === 'ascendente') {
      return `La ${nombre} muestra una tendencia creciente del ${Math.abs(velocidadCambio).toFixed(1)}% en el período analizado.`;
    } else if (tendencia === 'descendente') {
      return `La ${nombre} muestra una tendencia decreciente del ${Math.abs(velocidadCambio).toFixed(1)}% en el período analizado.`;
    } else {
      return `La ${nombre} se mantiene estable con variaciones mínimas del ${Math.abs(velocidadCambio).toFixed(1)}%.`;
    }
  }

  private generarDescripcionPuntoInflexion(indicador: string, cambioAnterior: number, cambioSiguiente: number): string {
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
    const indicador = this.configForm.value.indicador!;
    const periodo = parseInt(this.configForm.value.periodo!);
    const datos = this.generarDatosSimulados(indicador, periodo);
    const fechas = this.generarFechas(periodo);
    
    this.chartData = {
      labels: fechas,
      datasets: [
        {
          label: this.obtenerNombreIndicador(indicador),
          data: datos,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        }
      ]
    };
  }

  private obtenerNombreIndicador(indicador: string): string {
    const nombres = {
      'tasa-cesareas': 'Tasa de Cesáreas (%)',
      'mortalidad-materna': 'Mortalidad Materna (por 100k)',
      'ocupacion-uci': 'Ocupación UCI (%)',
      'tasa-infeccion': 'Tasa de Infección (%)',
      'tiempo-estancia': 'Tiempo de Estancia (días)'
    };
    
    return nombres[indicador as keyof typeof nombres] || indicador;
  }

  // =================== MÉTODOS AUXILIARES PARA INTEGRACIÓN REAL ===================

  private getIndicatorId(indicador: string): number {
    // Mapeo de indicadores a IDs reales (cuando esté disponible)
    const indicatorMap: { [key: string]: number } = {
      'tasa-cesareas': 1,
      'mortalidad-materna': 2,
      'ocupacion-uci': 3,
      'tasa-infeccion': 4,
      'tiempo-estancia': 5
    };
    return indicatorMap[indicador] || 1;
  }

  private getAreaId(area: string): number {
    // Mapeo de áreas a IDs reales (cuando esté disponible)
    const areaMap: { [key: string]: number } = {
      'maternidad': 1,
      'neonatologia': 2,
      'uci': 3,
      'quirurgico': 4,
      'ambulatorio': 5
    };
    return areaMap[area] || 1;
  }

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
