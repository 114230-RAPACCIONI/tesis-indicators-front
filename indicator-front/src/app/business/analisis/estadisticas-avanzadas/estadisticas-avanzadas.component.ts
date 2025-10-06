import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardService, AdvancedStatsRequest } from '../../../core/services/dashboard.service';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { ChartData, ChartOptions } from 'chart.js';

interface ResultadosEstadisticos {
  // Estadísticas básicas
  media: number;
  mediana: number;
  moda: number;
  desviacionEstandar: number;
  maximo: number;
  minimo: number;
  count: number;
  
  // Estadísticas avanzadas
  coeficienteVariacion: number;
  skewness: number;
  kurtosis: number;
  
  // Análisis temporal
  promedioMovil: number[];
  variabilidad: string;
  
  // Interpretación
  distribucion: string;
  calidadDatos: string;
  tendencia?: {
    direccion: 'ascendente' | 'descendente' | 'estable';
    pendiente: number;
    fuerza: string;
  };
}

@Component({
  selector: 'app-estadisticas-avanzadas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BarChartComponent],
  templateUrl: './estadisticas-avanzadas.component.html',
  styleUrls: ['./estadisticas-avanzadas.component.css']
})
export class EstadisticasAvanzadasComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  datosForm = new FormGroup({
    datos: new FormControl<string>('', [Validators.required]),
    ventana: new FormControl<number>(3, [Validators.required, Validators.min(2), Validators.max(10)]),
    tipoAnalisis: new FormControl<string>('completo', [Validators.required])
  });

  resultados: ResultadosEstadisticos | null = null;
  chartDataOriginal: ChartData<'bar'> | null = null;
  chartDataMovil: ChartData<'bar'> | null = null;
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
    // Inicializar formulario sin datos hardcodeados
    this.datosForm.patchValue({
      ventana: 3,
      tipoAnalisis: 'completo'
    });
  }

  calcularEstadisticas(): void {
    if (this.datosForm.invalid) return;

    const valores = this.datosForm.value.datos!.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
    
    if (valores.length < 5) {
      this.toastService.showError('Se requieren al menos 5 valores para un análisis significativo');
      return;
    }

    

    // Llamada real al servicio del backend
    const request = {
      values: valores,
      windowSize: this.datosForm.value.ventana!
    };

    this.dashboardService.getAdvancedStats(request).subscribe({
      next: (response: any) => {
        
        if (response.success) {
          this.resultados = this.mapearResultadosServidor(response.data);
          this.crearGraficos(valores, this.resultados.promedioMovil);
          this.toastService.showSuccess('Estadísticas calculadas exitosamente');
        } else {
          this.toastService.showError('Error al calcular estadísticas');
        }
      },
      error: (error) => {
        
        console.error('Error:', error);
        this.toastService.showError('Error al conectar con el servidor');
        // Fallback a cálculo local
        this.resultados = this.calcularEstadisticasLocales(valores, this.datosForm.value.ventana!);
        this.crearGraficos(valores, this.resultados.promedioMovil);
      }
    });
  }

  limpiarFormulario(): void {
    this.datosForm.reset();
    this.datosForm.patchValue({
      ventana: 3,
      tipoAnalisis: 'completo'
    });
    this.resultados = null;
    this.chartDataOriginal = null;
    this.chartDataMovil = null;
    this.toastService.showSuccess('Formulario limpiado');
  }

  private mapearResultadosServidor(data: any): ResultadosEstadisticos {
    return {
      // Estadísticas básicas
      media: data.mean,
      mediana: data.median,
      moda: data.mode,
      desviacionEstandar: data.standardDeviation,
      maximo: data.max,
      minimo: data.min,
      count: data.count,
      
      // Estadísticas avanzadas
      coeficienteVariacion: data.coefficientOfVariation,
      skewness: data.skewness,
      kurtosis: data.kurtosis,
      
      // Análisis temporal
      promedioMovil: data.movingAverage,
      variabilidad: data.variabilityLevel,
      
      // Interpretación
      distribucion: data.distributionShape,
      calidadDatos: data.dataQuality
    };
  }

  private calcularEstadisticasLocales(valores: number[], ventana: number): ResultadosEstadisticos {
    const media = valores.reduce((sum, val) => sum + val, 0) / valores.length;
    const desviacionEstandar = Math.sqrt(
      valores.reduce((sum, val) => sum + Math.pow(val - media, 2), 0) / valores.length
    );
    const maximo = Math.max(...valores);
    const minimo = Math.min(...valores);
    const promedioMovil = this.calcularPromedioMovil(valores, ventana);
    const coeficienteVariacion = (desviacionEstandar / media) * 100;
    
    // Calcular mediana y moda localmente
    const mediana = this.calcularMediana(valores);
    const moda = this.calcularModa(valores);
    
    const tendencia = this.analizarTendencia(valores);

    return {
      // Estadísticas básicas
      media,
      mediana,
      moda,
      desviacionEstandar,
      maximo,
      minimo,
      count: valores.length,
      
      // Estadísticas avanzadas
      coeficienteVariacion,
      skewness: 0, // No calculado localmente
      kurtosis: 0, // No calculado localmente
      
      // Análisis temporal
      promedioMovil,
      variabilidad: this.getVariabilityLevel(coeficienteVariacion),
      
      // Interpretación
      distribucion: 'No calculado',
      calidadDatos: this.getDataQuality(coeficienteVariacion, valores.length),
      tendencia
    };
  }

  private calcularPromedioMovil(valores: number[], ventana: number): number[] {
    const resultado: number[] = [];
    for (let i = ventana - 1; i < valores.length; i++) {
      const suma = valores.slice(i - ventana + 1, i + 1).reduce((sum, val) => sum + val, 0);
      resultado.push(suma / ventana);
    }
    return resultado;
  }

  private analizarTendencia(valores: number[]): { direccion: 'ascendente' | 'descendente' | 'estable'; pendiente: number; fuerza: string } {
    // Calcular pendiente usando regresión lineal simple
    const n = valores.length;
    const indices = Array.from({length: n}, (_, i) => i);
    
    const sumX = indices.reduce((sum, x) => sum + x, 0);
    const sumY = valores.reduce((sum, y) => sum + y, 0);
    const sumXY = indices.reduce((sum, x, i) => sum + x * valores[i], 0);
    const sumX2 = indices.reduce((sum, x) => sum + x * x, 0);
    
    const pendiente = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    
    // Calcular umbrales dinámicos basados en la variabilidad de los datos
    const media = valores.reduce((sum, val) => sum + val, 0) / valores.length;
    const desviacionEstandar = Math.sqrt(
      valores.reduce((sum, val) => sum + Math.pow(val - media, 2), 0) / valores.length
    );
    
    // Umbrales relativos a la desviación estándar
    const umbralEstable = desviacionEstandar * 0.1; // 10% de la desviación estándar
    const umbralModerado = desviacionEstandar * 0.3; // 30% de la desviación estándar
    
    let direccion: 'ascendente' | 'descendente' | 'estable';
    let fuerza: string;
    
    if (Math.abs(pendiente) < umbralEstable) {
      direccion = 'estable';
      fuerza = 'Estable';
    } else if (pendiente > 0) {
      direccion = 'ascendente';
      fuerza = pendiente > umbralModerado ? 'Fuerte' : 'Moderada';
    } else {
      direccion = 'descendente';
      fuerza = pendiente < -umbralModerado ? 'Fuerte' : 'Moderada';
    }
    
    return { direccion, pendiente, fuerza };
  }

  private crearGraficos(valoresOriginales: number[], promedioMovil: number[]): void {
    // Gráfico de datos originales vs promedio móvil
    this.chartDataOriginal = {
      labels: valoresOriginales.map((_, index) => `Período ${index + 1}`),
      datasets: [
        {
          label: 'Datos Originales',
          data: valoresOriginales,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        },
        {
          label: 'Promedio Móvil',
          data: [...Array(valoresOriginales.length - promedioMovil.length).fill(null), ...promedioMovil],
          backgroundColor: 'rgba(239, 68, 68, 0.8)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 2
        }
      ]
    };

    // Gráfico de promedio móvil
    this.chartDataMovil = {
      labels: promedioMovil.map((_, index) => `Período ${index + 1}`),
      datasets: [
        {
          label: 'Promedio Móvil',
          data: promedioMovil,
          backgroundColor: 'rgba(16, 185, 129, 0.8)',
          borderColor: 'rgba(16, 185, 129, 1)',
          borderWidth: 2
        }
      ]
    };
  }

  // =================== MÉTODOS PARA EL NUEVO DISEÑO ===================

  onDataInput(): void {
    // Método para manejar cambios en tiempo real en el input de datos
    const datos = this.datosForm.get('datos')?.value;
    if (datos) {
      // Aquí se pueden agregar validaciones en tiempo real
    }
  }

  getDataCount(): number {
    const datos = this.datosForm.get('datos')?.value;
    if (!datos) return 0;
    
    const valores = datos.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
    return valores.length;
  }

  getDataRange(): string {
    const datos = this.datosForm.get('datos')?.value;
    if (!datos) return '';
    
    const valores = datos.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
    if (valores.length === 0) return '';
    
    const min = Math.min(...valores);
    const max = Math.max(...valores);
    return `${min.toFixed(2)} - ${max.toFixed(2)}`;
  }

  getVariabilityClass(desviacionEstandar: number): string {
    // Clasificar la variabilidad basada en la desviación estándar relativa a la media
    if (!this.resultados) return 'good';
    
    const cv = (desviacionEstandar / this.resultados.media) * 100;
    if (cv < 10) return 'excellent';
    if (cv < 25) return 'good';
    return 'poor';
  }

  getVariabilityText(desviacionEstandar: number): string {
    if (!this.resultados) return 'Moderada';
    
    const cv = (desviacionEstandar / this.resultados.media) * 100;
    if (cv < 10) return 'Baja';
    if (cv < 25) return 'Moderada';
    return 'Alta';
  }

  getCVClass(coeficienteVariacion: number): string {
    // Clasificar el coeficiente de variación
    if (coeficienteVariacion < 10) return 'excellent';
    if (coeficienteVariacion < 25) return 'good';
    return 'poor';
  }

  getCVText(coeficienteVariacion: number): string {
    if (coeficienteVariacion < 10) return 'Baja';
    if (coeficienteVariacion < 25) return 'Moderada';
    return 'Alta';
  }

  getTrendIcon(direccion: string): string {
    switch (direccion) {
      case 'ascendente': return 'bi bi-arrow-up';
      case 'descendente': return 'bi bi-arrow-down';
      default: return 'bi bi-arrow-right';
    }
  }

  getTrendDescription(tendencia: any): string {
    switch (tendencia.direccion) {
      case 'ascendente':
        return `Los datos muestran una tendencia ascendente con una pendiente de ${tendencia.pendiente.toFixed(4)}. La fuerza de la tendencia es ${tendencia.fuerza.toLowerCase()}.`;
      case 'descendente':
        return `Los datos muestran una tendencia descendente con una pendiente de ${tendencia.pendiente.toFixed(4)}. La fuerza de la tendencia es ${tendencia.fuerza.toLowerCase()}.`;
      default:
        return 'Los datos muestran una tendencia estable sin cambios significativos a lo largo del tiempo.';
    }
  }

  // =================== MÉTODOS AUXILIARES PARA CÁLCULOS LOCALES ===================

  private calcularMediana(valores: number[]): number {
    const sorted = [...valores].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    
    if (sorted.length % 2 === 0) {
      return (sorted[mid - 1] + sorted[mid]) / 2;
    } else {
      return sorted[mid];
    }
  }

  private calcularModa(valores: number[]): number {
    const frequency: { [key: number]: number } = {};
    
    valores.forEach(val => {
      frequency[val] = (frequency[val] || 0) + 1;
    });
    
    let maxFreq = 0;
    let mode = 0;
    
    Object.entries(frequency).forEach(([val, freq]) => {
      if (freq > maxFreq) {
        maxFreq = freq;
        mode = parseFloat(val);
      }
    });
    
    return mode;
  }

  private getVariabilityLevel(coefficientOfVariation: number): string {
    if (coefficientOfVariation <= 10) return 'Baja variabilidad';
    if (coefficientOfVariation <= 25) return 'Variabilidad moderada';
    if (coefficientOfVariation <= 50) return 'Alta variabilidad';
    return 'Variabilidad muy alta';
  }

  private getDataQuality(coefficientOfVariation: number, sampleSize: number): string {
    if (sampleSize < 10) return 'Muestra pequeña - resultados preliminares';
    if (coefficientOfVariation <= 15) return 'Datos de alta calidad - baja variabilidad';
    if (coefficientOfVariation <= 30) return 'Datos de calidad moderada - variabilidad aceptable';
    return 'Datos de baja calidad - alta variabilidad';
  }
}
