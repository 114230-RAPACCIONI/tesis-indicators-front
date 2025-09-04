import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardService, AdvancedStatsRequest } from '../../../core/services/dashboard.service';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { ChartData, ChartOptions } from 'chart.js';

interface ResultadosEstadisticos {
  media: number;
  desviacionEstandar: number;
  maximo: number;
  minimo: number;
  promedioMovil: number[];
  coeficienteVariacion: number;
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
    // Inicializar con datos de ejemplo
    this.datosForm.patchValue({
      datos: '15.2, 14.8, 16.1, 15.9, 14.5, 16.3, 15.7, 14.9, 16.0, 15.4, 15.8, 16.2',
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

    this.loadingService.show('Calculando estadísticas avanzadas...');

    // Simular cálculo (aquí iría la llamada real al servicio)
    setTimeout(() => {
      this.loadingService.hide();
      this.resultados = this.calcularEstadisticasLocales(valores, this.datosForm.value.ventana!);
      this.crearGraficos(valores, this.resultados.promedioMovil);
      this.toastService.showSuccess('Estadísticas calculadas exitosamente');
    }, 2000);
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

  private calcularEstadisticasLocales(valores: number[], ventana: number): ResultadosEstadisticos {
    const media = valores.reduce((sum, val) => sum + val, 0) / valores.length;
    const desviacionEstandar = Math.sqrt(
      valores.reduce((sum, val) => sum + Math.pow(val - media, 2), 0) / valores.length
    );
    const maximo = Math.max(...valores);
    const minimo = Math.min(...valores);
    const promedioMovil = this.calcularPromedioMovil(valores, ventana);
    const coeficienteVariacion = (desviacionEstandar / media) * 100;
    
    const tendencia = this.analizarTendencia(valores);

    return {
      media,
      desviacionEstandar,
      maximo,
      minimo,
      promedioMovil,
      coeficienteVariacion,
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
    
    let direccion: 'ascendente' | 'descendente' | 'estable';
    let fuerza: string;
    
    if (Math.abs(pendiente) < 0.01) {
      direccion = 'estable';
      fuerza = 'Estable';
    } else if (pendiente > 0) {
      direccion = 'ascendente';
      fuerza = pendiente > 0.1 ? 'Fuerte' : pendiente > 0.05 ? 'Moderada' : 'Débil';
    } else {
      direccion = 'descendente';
      fuerza = pendiente < -0.1 ? 'Fuerte' : pendiente < -0.05 ? 'Moderada' : 'Débil';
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
}
