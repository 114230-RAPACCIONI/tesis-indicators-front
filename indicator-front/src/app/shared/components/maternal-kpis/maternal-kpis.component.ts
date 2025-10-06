import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DashboardService, MaternalKpisDto, AdvancedStatsDto, AdvancedStatsRequest } from '../../../core/services/dashboard.service';
import { BarChartComponent } from '../bar-chart/bar-chart.component';

// Definir la interfaz KpiCard localmente
interface KpiCard {
  id: number;
  title: string;
  value: string;
  unit: string;
  status: string;
  statusText: string;
  icon: string;
  subtitle: string;
  target: string;
  recommendation?: string;
}

@Component({
  selector: 'app-maternal-kpis',
  templateUrl: './maternal-kpis.component.html',
  styleUrls: ['./maternal-kpis.component.css'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BarChartComponent
  ],
  standalone: true
})
export class MaternalKpisComponent implements OnInit {
  maternalForm!: FormGroup;
  statsForm!: FormGroup;
  maternalKpis?: MaternalKpisDto;
  advancedStats?: AdvancedStatsDto;
  maternalKpiCards: KpiCard[] = [];
  statsKpiCards: KpiCard[] = [];
  chartData: any[] = [];
  chartOptions: any = {};

  constructor(
    private fb: FormBuilder,
    private dashboardService: DashboardService
  ) {
    this.maternalForm = this.fb.group({
      cesareans: ['', [Validators.required, Validators.min(0)]],
      totalDeliveries: ['', [Validators.required, Validators.min(1)]],
      maternalDeaths: ['', [Validators.required, Validators.min(0)]],
      totalBirths: ['', [Validators.required, Validators.min(1)]]
    });
    this.statsForm = this.fb.group({
      values: ['', [Validators.required]],
      windowSize: [3, [Validators.required, Validators.min(2), Validators.max(10)]]
    });
  }

  ngOnInit(): void {
    // No cargar datos automáticamente, esperar a que el usuario ingrese datos
  }

  calculateMaternalKpis(): void {
    if (this.maternalForm.valid) {
      const formValue = this.maternalForm.value;
      this.dashboardService.getMaternalKpis(
        formValue.cesareans,
        formValue.totalDeliveries,
        formValue.maternalDeaths,
        formValue.totalBirths
      ).subscribe({
        next: (response) => {
          this.maternalKpis = response.data;
          this.maternalKpiCards = this.createMaternalKpiCards(response.data);
        },
        error: (error) => {
          console.error('Error calculating maternal KPIs:', error);
        }
      });
    }
  }

  calculateAdvancedStats(): void {
    if (this.statsForm.valid) {
      const formValue = this.statsForm.value;
      const values = formValue.values.split(',').map((v: string) => parseFloat(v.trim()));
      
      const request: AdvancedStatsRequest = {
        values: values,
        windowSize: formValue.windowSize
      };

      this.dashboardService.getAdvancedStats(request).subscribe({
        next: (response) => {
          this.advancedStats = response.data;
          this.statsKpiCards = this.createStatsKpiCards(response.data);
          this.chartData = this.createChartData(response.data);
          this.chartOptions = this.createChartOptions();
        },
        error: (error) => {
          console.error('Error calculating advanced stats:', error);
        }
      });
    }
  }

  resetMaternalForm(): void {
    this.maternalForm.reset();
    this.maternalKpis = undefined;
    this.maternalKpiCards = [];
  }

  resetStatsForm(): void {
    this.statsForm.reset({
      windowSize: 3
    });
    this.advancedStats = undefined;
    this.statsKpiCards = [];
    this.chartData = [];
  }

  private createMaternalKpiCards(data: MaternalKpisDto): KpiCard[] {
    return [
      {
        id: 1,
        title: 'Tasa de Cesáreas',
        value: `${data.cesareanRate.toFixed(1)}%`,
        unit: '',
        status: data.whoCompliant ? 'excellent' : 'poor',
        statusText: data.whoCompliant ? 'Excelente' : 'Requiere Atención',
        icon: 'bi bi-scissors',
        subtitle: 'Porcentaje de cesáreas',
        target: '≤ 15% (OMS)',
        recommendation: data.whoCompliant ? 
          'Cumple con estándares OMS' : 
          'Revisar protocolos para reducir cesáreas innecesarias'
      },
      {
        id: 2,
        title: 'Mortalidad Materna',
        value: `${data.mortalityRatePer100k.toFixed(2)}`,
        unit: 'por 100,000 nacimientos',
        status: this.getMortalityStatus(data.mortalityRatePer100k),
        statusText: this.getMortalityStatusText(data.mortalityRatePer100k),
        icon: 'bi bi-heart-break',
        subtitle: 'Muertes maternas',
        target: '< 70 (OMS)',
        recommendation: this.getMortalityRecommendation(data.mortalityRatePer100k)
      },
      {
        id: 3,
        title: 'Riesgo Materno',
        value: data.riskLevel,
        unit: '',
        status: this.getRiskStatus(data.riskLevel),
        statusText: this.getRiskStatusText(data.riskLevel),
        icon: 'bi bi-shield-exclamation',
        subtitle: 'Nivel de riesgo',
        target: 'Bajo',
        recommendation: this.getRiskRecommendation(data.riskLevel)
      }
    ];
  }

  private createStatsKpiCards(data: AdvancedStatsDto): KpiCard[] {
    return [
      {
        id: 4,
        title: 'Promedio',
        value: data.mean.toFixed(2),
        unit: '',
        status: 'good',
        statusText: 'Estable',
        icon: 'bi bi-calculator',
        subtitle: 'Valor promedio',
        target: 'N/A'
      },
      {
        id: 5,
        title: 'Desviación Estándar',
        value: data.standardDeviation.toFixed(2),
        unit: '',
        status: 'good',
        statusText: 'Estable',
        icon: 'bi bi-graph-up',
        subtitle: 'Variabilidad',
        target: 'N/A'
      },
      {
        id: 6,
        title: 'Tendencia',
        value: this.getTrendValue(data.movingAverage),
        unit: '',
        status: this.getTrendStatus(data.movingAverage),
        statusText: this.getTrendStatusText(data.movingAverage),
        icon: 'bi bi-arrow-trend-up',
        subtitle: 'Dirección de tendencia',
        target: 'Estable',
        recommendation: this.getTrendRecommendation(data.movingAverage)
      }
    ];
  }

  private createChartData(data: AdvancedStatsDto): any[] {
    const labels = data.movingAverage.map((_: number, index: number) => `Día ${index + 1}`);
    
    return [
      {
        label: 'Promedio Móvil',
        data: data.movingAverage,
        backgroundColor: '#667eea',
        borderColor: '#667eea',
        borderWidth: 2
      }
    ];
  }

  private createChartOptions(): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: '#e2e8f0'
          }
        },
        x: {
          grid: {
            color: '#e2e8f0'
          }
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'top'
        }
      }
    };
  }

  private getMortalityStatus(rate: number): string {
    if (rate < 70) return 'excellent';
    if (rate < 140) return 'good';
    return 'poor';
  }

  private getMortalityStatusText(rate: number): string {
    if (rate < 70) return 'Excelente';
    if (rate < 140) return 'Bueno';
    return 'Requiere Atención';
  }

  private getMortalityRecommendation(rate: number): string {
    if (rate < 70) return 'Cumple con estándares OMS';
    if (rate < 140) return 'Implementar mejoras en atención prenatal';
    return 'Revisar urgentemente protocolos de atención materna';
  }

  private getRiskStatus(riskLevel: string): string {
    switch (riskLevel.toLowerCase()) {
      case 'bajo': return 'excellent';
      case 'medio': return 'good';
      case 'alto': return 'poor';
      default: return 'good';
    }
  }

  private getRiskStatusText(riskLevel: string): string {
    switch (riskLevel.toLowerCase()) {
      case 'bajo': return 'Excelente';
      case 'medio': return 'Bueno';
      case 'alto': return 'Requiere Atención';
      default: return 'Bueno';
    }
  }

  private getRiskRecommendation(riskLevel: string): string {
    switch (riskLevel.toLowerCase()) {
      case 'bajo': return 'Mantener protocolos actuales';
      case 'medio': return 'Reforzar medidas preventivas';
      case 'alto': return 'Implementar protocolos de alto riesgo';
      default: return 'Revisar protocolos';
    }
  }

  private getTrendValue(movingAverage: number[]): string {
    if (movingAverage.length < 2) return 'Estable';
    
    const first = movingAverage[0];
    const last = movingAverage[movingAverage.length - 1];
    const change = ((last - first) / first) * 100;
    
    if (change > 5) return '↗️ Creciente';
    if (change < -5) return '↘️ Decreciente';
    return '→ Estable';
  }

  private getTrendStatus(movingAverage: number[]): string {
    if (movingAverage.length < 2) return 'good';
    
    const first = movingAverage[0];
    const last = movingAverage[movingAverage.length - 1];
    const change = ((last - first) / first) * 100;
    
    if (Math.abs(change) < 5) return 'excellent';
    if (Math.abs(change) < 15) return 'good';
    return 'poor';
  }

  private getTrendStatusText(movingAverage: number[]): string {
    if (movingAverage.length < 2) return 'Estable';
    
    const first = movingAverage[0];
    const last = movingAverage[movingAverage.length - 1];
    const change = ((last - first) / first) * 100;
    
    if (Math.abs(change) < 5) return 'Excelente';
    if (Math.abs(change) < 15) return 'Bueno';
    return 'Requiere Atención';
  }

  private getTrendRecommendation(movingAverage: number[]): string {
    if (movingAverage.length < 2) return 'Mantener monitoreo';
    
    const first = movingAverage[0];
    const last = movingAverage[movingAverage.length - 1];
    const change = ((last - first) / first) * 100;
    
    if (Math.abs(change) < 5) return 'Tendencia estable, mantener protocolos';
    if (change > 15) return 'Tendencia creciente, revisar causas';
    if (change < -15) return 'Tendencia decreciente, verificar datos';
    return 'Monitorear tendencia';
  }
}

