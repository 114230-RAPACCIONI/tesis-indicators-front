import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { StatisticsService } from '../../../core/services/statistics.service';

interface DescriptiveStatistics {
  Media: number;
  Mediana: number;
  Moda: number;
  DesviacionEstandar: number;
  Varianza: number;
  CoeficienteVariacion: number;
  Rango: number;
  RangoIntercuartilico: number;
  Asimetria: number;
  Curtosis: number;
  Minimo: number;
  Maximo: number;
  Q1: number;
  Q3: number;
  D1: number;
  D9: number;
  P10: number;
  P90: number;
}

interface Indicator {
  id: number;
  name: string;
  areaName: string;
}

@Component({
  selector: 'app-estadisticas-avanzadas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './estadisticas-avanzadas.component.html',
  styleUrls: ['./estadisticas-avanzadas.component.css']
})
export class EstadisticasAvanzadasComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private statisticsService = inject(StatisticsService);

  // Formularios
  descriptiveForm = new FormGroup({
    indicatorId: new FormControl<number | null>(null, [Validators.required]),
    period: new FormControl<string>('monthly', [Validators.required]),
    areaId: new FormControl<number | null>(null)
  });

  percentilesForm = new FormGroup({
    indicatorId: new FormControl<number | null>(null, [Validators.required]),
    period: new FormControl<string>('monthly', [Validators.required]),
    percentiles: new FormControl<string>('10,25,50,75,90', [Validators.required]),
    areaId: new FormControl<number | null>(null)
  });

  correlationForm = new FormGroup({
    indicator1Id: new FormControl<number | null>(null, [Validators.required]),
    indicator2Id: new FormControl<number | null>(null, [Validators.required]),
    period: new FormControl<string>('monthly', [Validators.required]),
    areaId: new FormControl<number | null>(null)
  });

  tTestForm = new FormGroup({
    indicatorId: new FormControl<number | null>(null, [Validators.required]),
    period1: new FormControl<string>('', [Validators.required]),
    period2: new FormControl<string>('', [Validators.required]),
    areaId: new FormControl<number | null>(null)
  });

  // Datos
  indicators: Indicator[] = [];
  descriptiveStats: DescriptiveStatistics | null = null;
  percentiles: { [key: string]: number } = {};
  correlation: { correlation: number; interpretation: string } | null = null;
  tTestResult: any = null;

  // Estados
  activeTab = 'descriptive';
  isLoading = false;

  ngOnInit(): void {
    this.loadIndicators();
    this.initializeForms();
  }

  private loadIndicators(): void {
    // Cargar indicadores disponibles
    this.indicators = [
      { id: 1, name: 'Tasa de Cesáreas', areaName: 'Maternidad' },
      { id: 2, name: 'Mortalidad Materna', areaName: 'Maternidad' },
      { id: 3, name: 'Ocupación UCI', areaName: 'UCI Neonatal' },
      { id: 4, name: 'Tiempo de Espera', areaName: 'Consulta Externa' },
      { id: 5, name: 'Infecciones Nosocomiales', areaName: 'Pediatría' }
    ];
  }

  private initializeForms(): void {
    // Establecer fechas por defecto para t-test
    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const twoMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 2, 1);

    this.tTestForm.patchValue({
      period1: lastMonth.toISOString().substring(0, 7), // YYYY-MM
      period2: twoMonthsAgo.toISOString().substring(0, 7)
    });
  }

  // =================== ESTADÍSTICAS DESCRIPTIVAS ===================

  calculateDescriptiveStatistics(): void {
    if (this.descriptiveForm.invalid) {
      this.toastService.showError('Por favor complete todos los campos requeridos');
      return;
    }

    this.isLoading = true;
    const formValue = this.descriptiveForm.value;

    this.statisticsService.calculateDescriptiveStatistics(
      formValue.indicatorId!,
      formValue.period!,
      formValue.areaId || undefined
    ).subscribe({
      next: (response) => {
        this.descriptiveStats = response.statistics;
        this.isLoading = false;
        this.toastService.showSuccess('Estadísticas descriptivas calculadas exitosamente');
      },
      error: (error) => {
        this.isLoading = false;
        this.toastService.showError('Error al calcular estadísticas descriptivas');
        console.error('Error:', error);
      }
    });
  }

  // =================== PERCENTILES ===================

  calculatePercentiles(): void {
    if (this.percentilesForm.invalid) {
      this.toastService.showError('Por favor complete todos los campos requeridos');
      return;
    }

    this.isLoading = true;
    const formValue = this.percentilesForm.value;
    const percentilesList = formValue.percentiles!.split(',').map(p => parseFloat(p.trim()));

    this.statisticsService.calculatePercentiles(
      formValue.indicatorId!,
      percentilesList,
      formValue.period!,
      formValue.areaId || undefined
    ).subscribe({
      next: (response) => {
        this.percentiles = response.percentiles;
        this.isLoading = false;
        this.toastService.showSuccess('Percentiles calculados exitosamente');
      },
      error: (error) => {
        this.isLoading = false;
        this.toastService.showError('Error al calcular percentiles');
        console.error('Error:', error);
      }
    });
  }

  // =================== CORRELACIÓN ===================

  calculateCorrelation(): void {
    if (this.correlationForm.invalid) {
      this.toastService.showError('Por favor complete todos los campos requeridos');
      return;
    }

    const formValue = this.correlationForm.value;
    if (formValue.indicator1Id === formValue.indicator2Id) {
      this.toastService.showError('Los indicadores deben ser diferentes');
      return;
    }

    this.isLoading = true;

    this.statisticsService.calculateCorrelation(
      formValue.indicator1Id!,
      formValue.indicator2Id!,
      formValue.period!,
      formValue.areaId || undefined
    ).subscribe({
      next: (response) => {
        this.correlation = {
          correlation: response.correlation,
          interpretation: response.interpretation
        };
        this.isLoading = false;
        this.toastService.showSuccess('Correlación calculada exitosamente');
      },
      error: (error) => {
        this.isLoading = false;
        this.toastService.showError('Error al calcular correlación');
        console.error('Error:', error);
      }
    });
  }

  // =================== TEST T ===================

  performTTest(): void {
    if (this.tTestForm.invalid) {
      this.toastService.showError('Por favor complete todos los campos requeridos');
      return;
    }

    const formValue = this.tTestForm.value;
    if (formValue.period1 === formValue.period2) {
      this.toastService.showError('Los períodos deben ser diferentes');
      return;
    }

    this.isLoading = true;

    this.statisticsService.performTTest(
      formValue.indicatorId!,
      formValue.period1!,
      formValue.period2!,
      formValue.areaId || undefined
    ).subscribe({
      next: (response) => {
        this.tTestResult = response;
        this.isLoading = false;
        this.toastService.showSuccess('Test t realizado exitosamente');
      },
      error: (error) => {
        this.isLoading = false;
        this.toastService.showError('Error al realizar test t');
        console.error('Error:', error);
      }
    });
  }

  // =================== UTILIDADES ===================

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  getIndicatorName(id: number): string {
    const indicator = this.indicators.find(i => i.id === id);
    return indicator ? indicator.name : 'Indicador no encontrado';
  }

  formatNumber(value: number): string {
    return value.toFixed(2);
  }

  getCorrelationColor(correlation: number): string {
    const absCorrelation = Math.abs(correlation);
    if (absCorrelation >= 0.7) return 'text-success';
    if (absCorrelation >= 0.5) return 'text-warning';
    if (absCorrelation >= 0.3) return 'text-info';
    return 'text-muted';
  }

  getCorrelationIcon(correlation: number): string {
    const absCorrelation = Math.abs(correlation);
    if (absCorrelation >= 0.7) return 'bi-arrow-up-right';
    if (absCorrelation >= 0.5) return 'bi-arrow-right';
    if (absCorrelation >= 0.3) return 'bi-arrow-down-right';
    return 'bi-dash';
  }

  getSignificanceColor(pValue: number): string {
    if (pValue < 0.01) return 'text-success';
    if (pValue < 0.05) return 'text-warning';
    if (pValue < 0.10) return 'text-info';
    return 'text-muted';
  }

  exportResults(): void {
    // Implementar exportación de resultados
    this.toastService.showSuccess('Funcionalidad de exportación en desarrollo');
  }

  clearResults(): void {
    this.descriptiveStats = null;
    this.percentiles = {};
    this.correlation = null;
    this.tTestResult = null;
    this.toastService.showSuccess('Resultados limpiados');
  }
}
