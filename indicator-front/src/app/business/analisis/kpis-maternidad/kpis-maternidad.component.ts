import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DashboardService, MaternalKpisDto, AdvancedStatsDto, AdvancedStatsRequest } from '../../../core/services/dashboard.service';
import { KpiCardComponent } from '../../../shared/components/kpi-card/kpi-card.component';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-kpis-maternidad',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, KpiCardComponent, BarChartComponent],
  templateUrl: 'kpis-maternidad.component.html',
  styleUrls: ['kpis-maternidad.component.css']
})
export class KpisMaternidadComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  maternalForm = new FormGroup({
    cesareans: new FormControl<number>(0, [Validators.required, Validators.min(0)]),
    totalDeliveries: new FormControl<number>(0, [Validators.required, Validators.min(0)]),
    maternalDeaths: new FormControl<number>(0, [Validators.required, Validators.min(0)]),
    totalBirths: new FormControl<number>(0, [Validators.required, Validators.min(0)])
  });

  advancedStatsForm = new FormGroup({
    dataPoints: new FormControl<string>('', [Validators.required]),
    windowSize: new FormControl<number>(3, [Validators.required, Validators.min(2), Validators.max(10)])
  });

  maternalKpiCards: any[] = [];
  advancedStats: AdvancedStatsDto | null = null;
  movingAverageChartData: ChartData<'bar'> | null = null;
  movingAverageChartOptions: ChartOptions<'bar'> = {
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
    this.maternalForm.patchValue({
      cesareans: 45,
      totalDeliveries: 150,
      maternalDeaths: 2,
      totalBirths: 1000
    });
  }

  calculateMaternalKpis(): void {
    if (this.maternalForm.invalid) return;

    const values = this.maternalForm.value;
    this.loadingService.show('Calculando KPIs de maternidad...');

    this.dashboardService.getMaternalKpis(
      values.cesareans!,
      values.totalDeliveries!,
      values.maternalDeaths!,
      values.totalBirths!
    ).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.maternalKpiCards = this.createKpiCards(response.data);
          this.toastService.showSuccess('KPIs calculados exitosamente');
        } else {
          this.toastService.showError('Error al calcular KPIs');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error calculating maternal KPIs:', error);
        this.toastService.showError('Error al calcular KPIs');
      }
    });
  }

  resetMaternalForm(): void {
    this.maternalForm.reset();
    this.maternalKpiCards = [];
  }

  calculateAdvancedStats(): void {
    if (this.advancedStatsForm.invalid) return;

    const values = this.advancedStatsForm.value;
    const dataPoints = values.dataPoints!.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));

    if (dataPoints.length === 0) {
      this.toastService.showError('Ingresa datos válidos separados por comas');
      return;
    }

    const request: AdvancedStatsRequest = {
      values: dataPoints,
      windowSize: values.windowSize!
    };

    this.loadingService.show('Calculando estadísticas avanzadas...');

    this.dashboardService.getAdvancedStats(request).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.advancedStats = response.data;
          this.createMovingAverageChart();
          this.toastService.showSuccess('Estadísticas calculadas exitosamente');
        } else {
          this.toastService.showError('Error al calcular estadísticas');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error calculating advanced stats:', error);
        this.toastService.showError('Error al calcular estadísticas');
      }
    });
  }

  resetAdvancedStatsForm(): void {
    this.advancedStatsForm.reset();
    this.advancedStatsForm.patchValue({ windowSize: 3 });
    this.advancedStats = null;
    this.movingAverageChartData = null;
  }

  private createKpiCards(data: MaternalKpisDto): any[] {
    return [
      {
        title: 'Tasa de Cesáreas',
        value: `${data.cesareanRate}%`,
        description: 'Porcentaje de cesáreas sobre total de partos',
        icon: 'bi-heart-pulse',
        color: data.whoCompliant ? 'success' : 'warning',
        trend: data.whoCompliant ? 'up' : 'down'
      },
      {
        title: 'Mortalidad Materna',
        value: `${data.mortalityRatePer100k} por 100k`,
        description: 'Tasa de mortalidad materna por 100,000 nacimientos',
        icon: 'bi-exclamation-triangle',
        color: data.riskLevel === 'Bajo' ? 'success' : data.riskLevel === 'Medio' ? 'warning' : 'danger',
        trend: data.riskLevel === 'Bajo' ? 'up' : 'down'
      },
      {
        title: 'Cumplimiento OMS',
        value: data.whoStatus,
        description: 'Estado según estándares de la Organización Mundial de la Salud',
        icon: 'bi-check-circle',
        color: data.whoCompliant ? 'success' : 'danger',
        trend: data.whoCompliant ? 'up' : 'down'
      }
    ];
  }

  private createMovingAverageChart(): void {
    if (!this.advancedStats?.movingAverage) return;

    this.movingAverageChartData = {
      labels: this.advancedStats.movingAverage.map((_, index) => `Período ${index + 1}`),
      datasets: [
        {
          label: 'Promedio Móvil',
          data: this.advancedStats.movingAverage,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 2
        }
      ]
    };
  }
}
