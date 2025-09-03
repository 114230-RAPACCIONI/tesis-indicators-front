import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardService, MaternalKpisDto, AdvancedStatsDto, AdvancedStatsRequest } from '../../../core/services/dashboard.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { KpiCardComponent } from '../kpi-card/kpi-card.component';
import { BarChartComponent } from '../bar-chart/bar-chart.component';

@Component({
  selector: 'app-maternal-kpis',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    KpiCardComponent,
    BarChartComponent
  ],
  templateUrl: './maternal-kpis.component.html',
  styleUrls: ['./maternal-kpis.component.css']
})
export class MaternalKpisComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly fb = inject(FormBuilder);

  // Formularios
  maternalForm: FormGroup;
  statsForm: FormGroup;

  // Datos de resultados
  maternalKpis?: MaternalKpisDto;
  advancedStats?: AdvancedStatsDto;

  // KPIs para mostrar en cards
  maternalKpiCards: any[] = [];
  statsKpiCards: any[] = [];

  // Datos para gráficos
  chartData: any;

  constructor() {
    this.maternalForm = this.fb.group({
      cesareans: [100, [Validators.required, Validators.min(0)]],
      totalDeliveries: [500, [Validators.required, Validators.min(1)]],
      maternalDeaths: [2, [Validators.required, Validators.min(0)]],
      totalBirths: [10000, [Validators.required, Validators.min(1)]]
    });

    this.statsForm = this.fb.group({
      values: ['85,92,78,95,89,91,87,93,90,88', [Validators.required]],
      windowSize: [3, [Validators.required, Validators.min(2), Validators.max(10)]]
    });
  }

  ngOnInit(): void {
    // Cargar datos iniciales
    this.calculateMaternalKpis();
    this.calculateAdvancedStats();
  }

  /**
   * Calcula KPIs de maternidad
   */
  calculateMaternalKpis(): void {
    if (this.maternalForm.invalid) {
      this.toastService.error('Por favor, completa todos los campos correctamente');
      return;
    }

    const formValue = this.maternalForm.value;
    this.loadingService.show('Calculando KPIs de maternidad...');

    this.dashboardService.getMaternalKpis(
      formValue.cesareans,
      formValue.totalDeliveries,
      formValue.maternalDeaths,
      formValue.totalBirths
    ).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.maternalKpis = response.data;
          this.buildMaternalKpiCards();
          this.buildMaternalChart();
          this.toastService.success('KPIs de maternidad calculados exitosamente');
        } else {
          this.toastService.error(response.message || 'Error al calcular KPIs');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error al calcular KPIs de maternidad:', error);
        this.toastService.error('Error al calcular KPIs de maternidad');
      }
    });
  }

  /**
   * Calcula estadísticas avanzadas
   */
  calculateAdvancedStats(): void {
    if (this.statsForm.invalid) {
      this.toastService.error('Por favor, completa todos los campos correctamente');
      return;
    }

    const formValue = this.statsForm.value;
    
    // Parsear valores
    const values = formValue.values.split(',').map((v: string) => parseFloat(v.trim())).filter((v: number) => !isNaN(v));
    
    if (values.length < 2) {
      this.toastService.error('Debe ingresar al menos 2 valores válidos');
      return;
    }

    const request: AdvancedStatsRequest = {
      values: values,
      windowSize: formValue.windowSize
    };

    this.loadingService.show('Calculando estadísticas avanzadas...');

    this.dashboardService.getAdvancedStats(request).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.advancedStats = response.data;
          this.buildStatsKpiCards();
          this.buildStatsChart();
          this.toastService.success('Estadísticas avanzadas calculadas exitosamente');
        } else {
          this.toastService.error(response.message || 'Error al calcular estadísticas');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error al calcular estadísticas avanzadas:', error);
        this.toastService.error('Error al calcular estadísticas avanzadas');
      }
    });
  }

  /**
   * Construye las tarjetas KPI para maternidad
   */
  private buildMaternalKpiCards(): void {
    if (!this.maternalKpis) return;

    this.maternalKpiCards = [
      {
        id: 1,
        name: 'Tasa de Cesáreas',
        value: this.maternalKpis.cesareanRate,
        unit: '%',
        target: 12.5, // Promedio OMS (10-15%)
        icon: 'bi-activity',
        color: this.maternalKpis.whoCompliant ? 'success' : 'warning',
        trend: this.maternalKpis.whoCompliant ? 'Dentro del estándar OMS' : 'Fuera del estándar OMS'
      },
      {
        id: 2,
        name: 'Mortalidad Materna',
        value: this.maternalKpis.mortalityRatePer100k,
        unit: 'por 100k',
        target: 70, // Meta ODS
        icon: 'bi-heart-pulse',
        color: this.getRiskColor(this.maternalKpis.riskLevel),
        trend: `Nivel: ${this.maternalKpis.riskLevel}`
      },
      {
        id: 3,
        name: 'Cumplimiento OMS',
        value: this.maternalKpis.whoCompliant ? 100 : 0,
        unit: '%',
        target: 100,
        icon: 'bi-check-circle',
        color: this.maternalKpis.whoCompliant ? 'success' : 'danger',
        trend: this.maternalKpis.whoStatus
      }
    ];
  }

  /**
   * Construye las tarjetas KPI para estadísticas
   */
  private buildStatsKpiCards(): void {
    if (!this.advancedStats) return;

    this.statsKpiCards = [
      {
        id: 4,
        name: 'Media',
        value: this.advancedStats.mean,
        unit: '',
        target: this.advancedStats.mean,
        icon: 'bi-graph-up',
        color: 'primary',
        trend: `${this.advancedStats.count} valores`
      },
      {
        id: 5,
        name: 'Desviación Estándar',
        value: this.advancedStats.standardDeviation,
        unit: '',
        target: 0,
        icon: 'bi-bar-chart',
        color: 'info',
        trend: `Variabilidad: ${this.advancedStats.variabilityLevel}`
      },
      {
        id: 6,
        name: 'Rango',
        value: this.advancedStats.max - this.advancedStats.min,
        unit: '',
        target: this.advancedStats.max,
        icon: 'bi-arrows-expand',
        color: 'secondary',
        trend: `Min: ${this.advancedStats.min} - Max: ${this.advancedStats.max}`
      }
    ];
  }

  /**
   * Construye gráfico de KPIs de maternidad
   */
  private buildMaternalChart(): void {
    if (!this.maternalKpis) return;

    this.chartData = {
      labels: ['Tasa de Cesáreas', 'Estándar OMS Min', 'Estándar OMS Max'],
      datasets: [{
        label: 'Porcentaje',
        data: [this.maternalKpis.cesareanRate, 10, 15],
        backgroundColor: [
          this.maternalKpis.whoCompliant ? '#28a745' : '#ffc107',
          '#17a2b8',
          '#17a2b8'
        ]
      }]
    };
  }

  /**
   * Construye gráfico de estadísticas avanzadas
   */
  private buildStatsChart(): void {
    if (!this.advancedStats) return;

    const labels = this.advancedStats.movingAverage.map((_, index) => `Periodo ${index + 1}`);
    
    this.chartData = {
      labels: labels,
      datasets: [{
        label: 'Media Móvil',
        data: this.advancedStats.movingAverage,
        borderColor: '#007bff',
        backgroundColor: 'rgba(0, 123, 255, 0.1)',
        fill: true
      }]
    };
  }

  /**
   * Obtiene color según nivel de riesgo
   */
  private getRiskColor(riskLevel: string): string {
    switch (riskLevel.toLowerCase()) {
      case 'muy bajo': return 'success';
      case 'bajo': return 'info';
      case 'moderado': return 'warning';
      case 'alto': return 'danger';
      case 'muy alto': return 'danger';
      default: return 'secondary';
    }
  }

  /**
   * Resetea el formulario de maternidad
   */
  resetMaternalForm(): void {
    this.maternalForm.reset({
      cesareans: 100,
      totalDeliveries: 500,
      maternalDeaths: 2,
      totalBirths: 10000
    });
    this.maternalKpis = undefined;
    this.maternalKpiCards = [];
  }

  /**
   * Resetea el formulario de estadísticas
   */
  resetStatsForm(): void {
    this.statsForm.reset({
      values: '85,92,78,95,89,91,87,93,90,88',
      windowSize: 3
    });
    this.advancedStats = undefined;
    this.statsKpiCards = [];
  }
}

