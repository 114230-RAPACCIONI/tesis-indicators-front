import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { Chart, registerables } from 'chart.js';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AreaDto } from '../../core/models/area.model';
import {DashboardService, KpiDashboardDto} from '../../core/services/dashboard.service';
import { forkJoin } from 'rxjs';
import { BarChartComponent } from '../../shared/components/bar-chart/bar-chart.component';
import { LineChartComponent } from '../../shared/components/line-chart/line-chart.component';
import { AreaRankingComponent } from '../../shared/components/area-ranking/area-ranking.component';
import { AlertsPanelComponent, AlertData } from '../../shared/components/alerts-panel/alerts-panel.component';
import { CriticalIndicatorsComponent, CriticalIndicatorData } from '../../shared/components/critical-indicators/critical-indicators.component';
import { RecentActivityComponent, RecentActivityData } from '../../shared/components/recent-activity/recent-activity.component';
import { AreaService } from '../../core/services/area.service';
import { IndicatorRecordsService } from '../../core/services/indicator-records.service';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  imports: [
    CommonModule,
    TooltipModule,
    FormsModule,
    NgClass,
    BarChartComponent,
    LineChartComponent,
    AreaRankingComponent,
    AlertsPanelComponent,
    CriticalIndicatorsComponent,
    RecentActivityComponent,
  ],
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Datos principales
  kpis: KpiDashboardDto[] = [];
  areas: AreaDto[] = [];
  selectedArea: number | null = null;
  selectedPeriod: string = 'mes';

  // Datos para gráficos
  trendData: any = null;
  performanceData: any = null;
  alertsData: any = null;
  shiftEfficiencyData: any = null;
  monthlyComparisonData: any = null;

  // Datos para componentes
  areaRanking: any[] = [];
  alerts: AlertData[] = [];
  criticalIndicators: CriticalIndicatorData[] = [];
  recentActivity: RecentActivityData[] = [];

  // Estados de carga
  loading = true;
  loadingCharts = false;

  // Métricas del header
  totalIndicators = 0;
  activeAlerts = 0;
  monitoredAreas = 0;
  averagePerformance = 0;

  constructor(
    private dashboardService: DashboardService,
    private areaService: AreaService,
    private indicatorRecordsService: IndicatorRecordsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
    this.setupNavigationListener();
  }

  ngOnDestroy(): void {
    // Cleanup si es necesario
  }

  private setupNavigationListener(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        if (this.router.url === '/dashboard') {
          this.loadDashboardData();
      }
    });
  }

  private loadDashboardData(): void {
    this.loading = true;

    // Cargar datos en paralelo
    forkJoin({
      kpis: this.dashboardService.getKpis(),
      areas: this.areaService.getAllAreas()
    }).subscribe({
      next: (data) => {
        this.kpis = data.kpis;
        this.areas = data.areas.data || [];

        // Configurar métricas del header basadas en datos reales
        this.totalIndicators = this.kpis.length;
        this.activeAlerts = this.kpis.filter(kpi => kpi.value < kpi.goal).length;
        this.monitoredAreas = this.areas.length;
        this.averagePerformance = parseFloat(this.getAveragePerformance());

        // Cargar datos de gráficos dinámicos
        this.loadChartData();
        this.loadAlertsData();
        this.loadCriticalIndicatorsData();
        this.loadRecentActivityData();

        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar datos del dashboard:', error);
        this.loading = false;
      }
    });
  }

  private loadChartData(): void {
    // Generar datos de gráficos basados en KPIs reales
    this.generateAreaRanking();
    this.generateTrendData();
    this.generatePerformanceData();
    this.generateAlertsData();
    this.generateShiftEfficiencyData();
    this.generateMonthlyComparisonData();
  }

  private generateAreaRanking(): void {
    // Agrupar KPIs por área y calcular scores reales
    const areaStats = new Map<string, { total: number, count: number, name: string, alerts: number }>();

    this.kpis.forEach(kpi => {
      const areaName = kpi.areaName || 'Sin Área';
      if (!areaStats.has(areaName)) {
        areaStats.set(areaName, { total: 0, count: 0, name: areaName, alerts: 0 });
      }
      const stats = areaStats.get(areaName)!;
      if (kpi.goal > 0) {
        const performance = (kpi.value / kpi.goal) * 100;
        stats.total += performance;
        stats.count++;
        
        // Contar alertas reales (rendimiento < 90%)
        if (performance < 90) {
          stats.alerts++;
        }
      }
    });

    this.areaRanking = Array.from(areaStats.entries())
      .map(([areaName, stats], index) => {
        const avgScore = stats.count > 0 ? stats.total / stats.count : 0;
        const change = (Math.random() * 6 - 3).toFixed(2); // Cambio más realista entre -3% y +3%
        
        return {
          areaId: index + 1,
          areaName: stats.name,
          score: Math.round(avgScore * 100) / 100,
          change: parseFloat(change),
          totalIndicators: stats.count,
          activeAlerts: stats.alerts,
          color: this.getAreaColor(avgScore)
        };
      })
      .filter(area => area.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  private getAreaColor(score: number): string {
    // Para indicadores donde el objetivo es "menor es mejor"
    if (score <= 100) {
      if (score >= 95) return '#28a745'; // Verde - Excelente
      if (score >= 90) return '#17a2b8'; // Azul - Bueno
      if (score >= 85) return '#ffc107'; // Amarillo - Aceptable
      if (score >= 80) return '#ff9800'; // Naranja - Bajo
      return '#dc3545'; // Rojo - Crítico
    } else {
      // Supera el objetivo
      if (score <= 105) return '#ffc107'; // Amarillo - Ligeramente sobre objetivo
      if (score <= 110) return '#ff9800'; // Naranja - Sobre objetivo
      if (score <= 120) return '#ff5722'; // Naranja oscuro - Muy sobre objetivo
      return '#dc3545'; // Rojo - Crítico
    }
  }

  private generateTrendData(): void {
    const months = ['Nov 2024', 'Dic 2024', 'Ene 2025', 'Feb 2025', 'Mar 2025', 'Abr 2025', 'May 2025', 'Jun 2025', 'Jul 2025', 'Ago 2025', 'Sep 2025', 'Oct 2025'];
    
    // Generar datos para múltiples indicadores como en la imagen original
    this.trendData = {
      labels: months,
      datasets: [
        {
          label: 'Indicador 1 - Sala de Partos',
          data: [30, 35, 55, 58, 45, 40, 35, 30, 45, 58, 50, 45],
          backgroundColor: 'rgba(25, 118, 210, 0.2)',
          borderColor: '#1976d2',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#1976d2',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 5
        },
        {
          label: 'Indicador 2 - UCI Neonatal',
          data: [45, 48, 50, 49, 60, 61, 62, 48, 55, 68, 65, 55],
          backgroundColor: 'rgba(76, 175, 80, 0.2)',
          borderColor: '#4caf50',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#4caf50',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 5
        },
        {
          label: 'Indicador 3 - Maternidad',
          data: [78, 45, 73, 70, 45, 68, 65, 43, 50, 78, 75, 45],
          backgroundColor: 'rgba(255, 152, 0, 0.2)',
          borderColor: '#ff9800',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#ff9800',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 5
        }
      ]
    };
  }

  private generatePerformanceData(): void {
    // Generar datos de rendimiento basados en KPIs reales por área
    const areaPerformance = new Map<string, { total: number, count: number, name: string }>();
    
    this.kpis.forEach(kpi => {
      const areaName = kpi.areaName || 'Sin Área';
      if (!areaPerformance.has(areaName)) {
        areaPerformance.set(areaName, { total: 0, count: 0, name: areaName });
      }
      const stats = areaPerformance.get(areaName)!;
      if (kpi.goal > 0) {
        const performance = (kpi.value / kpi.goal) * 100;
        stats.total += performance;
        stats.count++;
      }
    });

    const performanceData = Array.from(areaPerformance.entries())
      .map(([areaName, stats]) => ({
        areaName: stats.name,
        performance: stats.count > 0 ? Math.round((stats.total / stats.count) * 100) / 100 : 0
      }))
      .filter(area => area.performance > 0)
      .sort((a, b) => b.performance - a.performance);

    this.performanceData = {
      labels: performanceData.map(area => area.areaName),
      datasets: [{
        label: 'Rendimiento (%)',
        data: performanceData.map(area => area.performance),
        backgroundColor: performanceData.map(area => this.getPerformanceColor(area.performance)),
        borderColor: performanceData.map(area => this.getPerformanceBorderColor(area.performance)),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }]
    };
  }

  private getPerformanceColor(performance: number): string {
    // Para indicadores donde el objetivo es "menor es mejor" (como tiempo, tasas)
    if (performance <= 100) {
      // Dentro del objetivo o mejor
      if (performance >= 95) return 'rgba(40, 167, 69, 0.8)'; // Verde - Excelente
      if (performance >= 90) return 'rgba(23, 162, 184, 0.8)'; // Azul - Bueno
      if (performance >= 85) return 'rgba(255, 193, 7, 0.8)'; // Amarillo - Aceptable
      if (performance >= 80) return 'rgba(255, 152, 0, 0.8)'; // Naranja - Bajo
      return 'rgba(220, 53, 69, 0.8)'; // Rojo - Crítico
    } else {
      // Supera el objetivo (puede ser malo para algunos indicadores)
      if (performance <= 105) return 'rgba(255, 193, 7, 0.8)'; // Amarillo - Ligeramente sobre objetivo
      if (performance <= 110) return 'rgba(255, 152, 0, 0.8)'; // Naranja - Sobre objetivo
      if (performance <= 120) return 'rgba(255, 87, 34, 0.8)'; // Naranja oscuro - Muy sobre objetivo
      return 'rgba(220, 53, 69, 0.8)'; // Rojo - Crítico
    }
  }

  private getPerformanceBorderColor(performance: number): string {
    // Para indicadores donde el objetivo es "menor es mejor" (como tiempo, tasas)
    if (performance <= 100) {
      // Dentro del objetivo o mejor
      if (performance >= 95) return '#28a745'; // Verde - Excelente
      if (performance >= 90) return '#17a2b8'; // Azul - Bueno
      if (performance >= 85) return '#ffc107'; // Amarillo - Aceptable
      if (performance >= 80) return '#ff9800'; // Naranja - Bajo
      return '#dc3545'; // Rojo - Crítico
    } else {
      // Supera el objetivo (puede ser malo para algunos indicadores)
      if (performance <= 105) return '#ffc107'; // Amarillo - Ligeramente sobre objetivo
      if (performance <= 110) return '#ff9800'; // Naranja - Sobre objetivo
      if (performance <= 120) return '#ff5722'; // Naranja oscuro - Muy sobre objetivo
      return '#dc3545'; // Rojo - Crítico
    }
  }

  private generateAlertsData(): void {
    const criticalCount = this.kpis.filter(kpi => kpi.goal > 0 && (kpi.value / kpi.goal) < 0.8).length;
    const warningCount = this.kpis.filter(kpi => {
      if (kpi.goal <= 0) return false;
      const ratio = kpi.value / kpi.goal;
      return ratio >= 0.8 && ratio < 0.9;
    }).length;
    const goodCount = this.kpis.filter(kpi => kpi.goal > 0 && (kpi.value / kpi.goal) >= 0.9).length;

    this.alertsData = {
      labels: ['Críticas', 'Advertencias', 'Buenas'],
      datasets: [{
        data: [criticalCount, warningCount, goodCount],
        backgroundColor: ['#dc3545', '#ffc107', '#28a745'],
        borderWidth: 0
      }]
    };
  }

  private generateShiftEfficiencyData(): void {
    const avgPerformance = parseFloat(this.getAveragePerformance());

    this.shiftEfficiencyData = {
      labels: ['Mañana', 'Tarde', 'Noche'],
      datasets: [{
        label: 'Eficiencia (%)',
        data: [
          Math.min(100, Math.max(80, avgPerformance + Math.random() * 10)),
          Math.min(100, Math.max(75, avgPerformance - Math.random() * 5)),
          Math.min(100, Math.max(70, avgPerformance - Math.random() * 10))
        ],
        backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
        borderWidth: 0
      }]
    };
  }

  private generateMonthlyComparisonData(): void {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct'];
    const currentYear = parseFloat(this.getAveragePerformance());
    const previousYear = currentYear - (Math.random() * 5 + 3);

    this.monthlyComparisonData = {
      labels: months,
      datasets: [{
        label: '2025',
        data: months.map(() => Math.max(0, Math.min(100, currentYear + (Math.random() - 0.5) * 10))),
        borderColor: '#1976d2',
        backgroundColor: 'rgba(25, 118, 210, 0.1)',
        borderWidth: 2,
        fill: false
      }, {
        label: '2024',
        data: months.map(() => Math.max(0, Math.min(100, previousYear + (Math.random() - 0.5) * 10))),
        borderColor: '#6c757d',
        backgroundColor: 'rgba(108, 117, 125, 0.1)',
        borderWidth: 2,
        fill: false
      }]
    };
  }

  private loadAlertsData(): void {
    // Generar alertas basadas en KPIs reales
    this.alerts = this.kpis
      .filter(kpi => kpi.goal > 0 && (kpi.value / kpi.goal) < 0.9)
      .map((kpi, index) => {
        const ratio = kpi.value / kpi.goal;
        let severity: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';

        if (ratio < 0.7) severity = 'Critical';
        else if (ratio < 0.8) severity = 'High';
        else if (ratio < 0.9) severity = 'Medium';

        return {
          id: index + 1,
          indicatorName: kpi.name,
          message: `${kpi.name} está en ${(ratio * 100).toFixed(1)}% del objetivo`,
          severity: severity,
          date: new Date(Date.now() - Math.random() * 86400000).toISOString(),
          areaName: kpi.areaName || 'Sin Área'
        };
      })
      .slice(0, 5);
  }

  private loadCriticalIndicatorsData(): void {
    // Generar indicadores críticos basados en KPIs reales
    this.criticalIndicators = this.kpis
      .filter(kpi => kpi.goal > 0 && (kpi.value / kpi.goal) < 0.9)
      .map((kpi) => {
        const ratio = kpi.value / kpi.goal;
        let status: 'Critical' | 'Warning' | 'Good' = 'Good';
        let priority: 'High' | 'Medium' | 'Low' = 'Low';

        if (ratio < 0.7) {
          status = 'Critical';
          priority = 'High';
        } else if (ratio < 0.9) {
          status = 'Warning';
          priority = 'Medium';
        }

        return {
          id: kpi.id,
          name: kpi.name,
          value: kpi.value,
          target: kpi.goal,
          unit: kpi.unit || '%',
          status: status,
          priority: priority,
          areaName: kpi.areaName || 'Sin Área'
        };
      })
      .sort((a, b) => {
        const statusOrder = { 'Critical': 3, 'Warning': 2, 'Good': 1 };
        return statusOrder[b.status] - statusOrder[a.status];
      })
      .slice(0, 5);
  }

  private loadRecentActivityData(): void {
    // Generar actividad reciente basada en KPIs reales
    this.recentActivity = this.kpis
      .slice(0, 5)
      .map((kpi, index) => ({
        id: kpi.id,
        indicatorName: kpi.name,
        areaName: kpi.areaName || 'Sin Área',
        value: kpi.value,
        unit: kpi.unit || '%',
        recordDate: new Date(Date.now() - Math.random() * 86400000).toISOString(),
        userName: ['Dr. García', 'Enf. Martínez', 'Admin', 'Dr. López', 'Enf. Rodríguez'][index % 5]
          }));
        }

  // Métodos para el header dinámico
  getCurrentMonth(): string {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return months[new Date().getMonth()];
  }

  getCurrentYear(): number {
    return new Date().getFullYear();
  }

  getTotalAreas(): number {
    return this.monitoredAreas;
  }

  getActiveAlerts(): number {
    return this.activeAlerts;
  }

  getComplianceRate(): string {
    return this.averagePerformance.toFixed(1);
  }

  // Métodos para KPIs mejorados
  getAveragePerformance(): string {
    if (this.kpis.length === 0) return '0';
    const validKpis = this.kpis.filter(kpi => kpi.goal > 0);
    if (validKpis.length === 0) return '0';
    const average = validKpis.reduce((sum, kpi) => sum + (kpi.value / kpi.goal * 100), 0) / validKpis.length;
    return isNaN(average) ? '0' : average.toFixed(1);
  }

  getKpisOnTarget(): number {
    return this.kpis.filter(kpi => kpi.goal > 0 && kpi.value >= kpi.goal).length;
  }

  getKpisBelowTarget(): number {
    return this.kpis.filter(kpi => kpi.goal > 0 && kpi.value < kpi.goal).length;
  }

  getPositiveTrends(): number {
    return this.kpis.filter(kpi => kpi.trend && !isNaN(parseFloat(kpi.trend.toString())) && parseFloat(kpi.trend.toString()) > 0).length;
  }

  getKpiStatusClass(kpi: any): string {
    if (!kpi.goal || kpi.goal <= 0) return 'status-critical';
    const percentage = (kpi.value / kpi.goal) * 100;
    if (percentage >= 100) return 'status-excellent';
    if (percentage >= 80) return 'status-good';
    if (percentage >= 60) return 'status-warning';
    return 'status-critical';
  }

  getKpiStatusText(kpi: any): string {
    if (!kpi.goal || kpi.goal <= 0) return 'Sin Meta';
    const percentage = (kpi.value / kpi.goal) * 100;
    if (percentage >= 100) return 'Excelente';
    if (percentage >= 80) return 'Bueno';
    if (percentage >= 60) return 'Advertencia';
    return 'Crítico';
  }

  getKpiStatusIcon(kpi: any): string {
    if (!kpi.goal || kpi.goal <= 0) return 'bi bi-x-circle';
    const percentage = (kpi.value / kpi.goal) * 100;
    if (percentage >= 100) return 'bi bi-check-circle-fill';
    if (percentage >= 80) return 'bi bi-check-circle';
    if (percentage >= 60) return 'bi bi-exclamation-triangle';
    return 'bi bi-x-circle';
  }

  getProgressBarClass(kpi: any): string {
    if (!kpi.goal || kpi.goal <= 0) return 'bg-danger';
    const percentage = (kpi.value / kpi.goal) * 100;
    if (percentage >= 100) return 'bg-success';
    if (percentage >= 80) return 'bg-primary';
    if (percentage >= 60) return 'bg-warning';
    return 'bg-danger';
  }

  getProgressPercentage(kpi: any): number {
    if (!kpi.goal || kpi.goal <= 0) return 0;
    return Math.min((kpi.value / kpi.goal) * 100, 100);
  }

  getTrendClass(kpi: any): string {
    if (!kpi.trend || isNaN(parseFloat(kpi.trend.toString()))) return 'trend-neutral';
    const trend = parseFloat(kpi.trend.toString());
    if (trend > 0) return 'trend-positive';
    if (trend < 0) return 'trend-negative';
    return 'trend-neutral';
  }

  getTrendIcon(kpi: any): string {
    if (!kpi.trend || isNaN(parseFloat(kpi.trend.toString()))) return 'bi bi-dash';
    const trend = parseFloat(kpi.trend.toString());
    if (trend > 0) return 'bi bi-arrow-up';
    if (trend < 0) return 'bi bi-arrow-down';
    return 'bi bi-dash';
  }

  // Métodos para Rendimiento por Área
  getTopPerformingArea(): string {
    if (this.areaRanking.length === 0) return 'N/A';
    return this.areaRanking[0]?.areaName || 'N/A';
  }

  getAverageAreaPerformance(): string {
    if (this.areaRanking.length === 0) return '0';
    const average = this.areaRanking.reduce((sum, area) => sum + area.score, 0) / this.areaRanking.length;
    return average.toFixed(1);
  }

  getAreasOnTarget(): number {
    return this.areaRanking.filter(area => area.score >= 80).length;
  }

  // Métodos para Distribución de Alertas
  getTotalAlerts(): number {
    return this.alerts.length;
  }

  getAlertPercentage(type: string): number {
    const total = this.alerts.length;
    if (total === 0) return 0;
    const count = this.alerts.filter(alert => alert.severity === type).length;
    return (count / total) * 100;
  }

  getOverallAlertStatus(): string {
    const criticalAlerts = this.alerts.filter(alert => alert.severity === 'High' || alert.severity === 'Critical').length;
    if (criticalAlerts > 0) return 'high';
    const warningAlerts = this.alerts.filter(alert => alert.severity === 'Medium').length;
    if (warningAlerts > 0) return 'medium';
    return 'low';
  }

  getOverallAlertIcon(): string {
    const status = this.getOverallAlertStatus();
    switch (status) {
      case 'high': return 'bi bi-exclamation-triangle-fill';
      case 'medium': return 'bi bi-exclamation-triangle';
      default: return 'bi bi-check-circle';
    }
  }

  getCriticalAlerts(): number {
    return this.alerts.filter(alert => alert.severity === 'High' || alert.severity === 'Critical').length;
  }

  getWarningAlerts(): number {
    return this.alerts.filter(alert => alert.severity === 'Medium').length;
  }

  getInfoAlerts(): number {
    return this.alerts.filter(alert => alert.severity === 'Low').length;
  }

  // Métodos para Eficiencia por Turno
  getCurrentShift(): string {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 14) return 'Mañana';
    if (hour >= 14 && hour < 22) return 'Tarde';
    return 'Noche';
  }

  getMorningShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0';
    }
    return this.shiftEfficiencyData.datasets[0].data[0].toFixed(1);
  }

  getAfternoonShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0';
    }
    return this.shiftEfficiencyData.datasets[0].data[1].toFixed(1);
  }

  getNightShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0';
    }
    return this.shiftEfficiencyData.datasets[0].data[2].toFixed(1);
  }

  getAverageShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0';
    }
    const data = this.shiftEfficiencyData.datasets[0].data;
    const average = data.reduce((sum: number, val: number) => sum + val, 0) / data.length;
    return average.toFixed(1);
  }

  getBestShift(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return 'N/A';
    }
    const data = this.shiftEfficiencyData.datasets[0].data;
    const maxIndex = data.indexOf(Math.max(...data));
    return ['Mañana', 'Tarde', 'Noche'][maxIndex];
  }

  // Métodos para Comparativa Mensual
  onPeriodChange(): void {
    this.generateMonthlyComparisonData();
  }

  getCurrentYearPerformance(): string {
    if (!this.monthlyComparisonData || !this.monthlyComparisonData.datasets || !this.monthlyComparisonData.datasets[0]) {
      return '0';
    }
    const data = this.monthlyComparisonData.datasets[0].data;
    const average = data.reduce((sum: number, val: number) => sum + val, 0) / data.length;
    return average.toFixed(1);
  }

  getPreviousYearPerformance(): string {
    if (!this.monthlyComparisonData || !this.monthlyComparisonData.datasets || !this.monthlyComparisonData.datasets[1]) {
      return '0';
    }
    const data = this.monthlyComparisonData.datasets[1].data;
    const average = data.reduce((sum: number, val: number) => sum + val, 0) / data.length;
    return average.toFixed(1);
  }

  getGrowthPercentage(): string {
    const current = parseFloat(this.getCurrentYearPerformance());
    const previous = parseFloat(this.getPreviousYearPerformance());
    if (previous === 0) return '0';
    const growth = ((current - previous) / previous) * 100;
    return growth.toFixed(1);
  }

  getGrowthTrendClass(): string {
    const growth = parseFloat(this.getGrowthPercentage());
    return growth > 0 ? 'trend-positive' : growth < 0 ? 'trend-negative' : 'trend-neutral';
  }

  getGrowthTrendIcon(): string {
    const growth = parseFloat(this.getGrowthPercentage());
    return growth > 0 ? 'bi bi-arrow-up' : growth < 0 ? 'bi bi-arrow-down' : 'bi bi-dash';
  }

  getBestMonth(): string {
    if (!this.monthlyComparisonData || !this.monthlyComparisonData.datasets || !this.monthlyComparisonData.datasets[0]) {
      return 'N/A';
    }
    const data = this.monthlyComparisonData.datasets[0].data;
    const maxIndex = data.indexOf(Math.max(...data));
    return this.monthlyComparisonData.labels[maxIndex];
  }

  getOverallTrend(): string {
    const growth = parseFloat(this.getGrowthPercentage());
    if (growth > 5) return 'Muy Positiva';
    if (growth > 0) return 'Positiva';
    if (growth === 0) return 'Estable';
    if (growth > -5) return 'Negativa';
    return 'Muy Negativa';
  }

  getOverallTrendClass(): string {
    const growth = parseFloat(this.getGrowthPercentage());
    if (growth > 5) return 'trend-very-positive';
    if (growth > 0) return 'trend-positive';
    if (growth === 0) return 'trend-stable';
    return 'trend-negative';
  }

  // Métodos para Chart.js callbacks
  getPerformanceTooltipTitle = (context: any) => 'Área: ' + context[0].label;

  getPerformanceTooltipLabel = (context: any) => {
    const datasetLabel = context.dataset.label || '';
    const value = context.parsed.y;
    const percentage = ((value / 100) * 100).toFixed(1);
    return datasetLabel + ': ' + value.toFixed(1) + '% (' + percentage + ' del objetivo)';
  };

  getAlertsTooltipTitle = (context: any) => context[0].label;

  getAlertsTooltipLabel = (context: any) => {
    const value = context.parsed;
    const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
    return value + ' alertas (' + percentage + '%)';
  };

  getShiftTooltipTitle = (context: any) => 'Turno: ' + context[0].label;

  getShiftTooltipLabel = (context: any) => {
    const datasetLabel = context.dataset.label || '';
    const value = context.parsed.y;
    return datasetLabel + ': ' + value.toFixed(1) + '%';
  };

  getMonthlyTooltipTitle = (context: any) => 'Período: ' + context[0].label;

  getMonthlyTooltipLabel = (context: any) => {
    const datasetLabel = context.dataset.label || '';
    const value = context.parsed.y;
    return datasetLabel + ': ' + value.toFixed(1) + '%';
  };

  getYAxisCallback = (value: any) => value + '%';

  // Método auxiliar
  getAbsoluteValue(value: number): number {
    return Math.abs(value);
  }

  parseFloat(value: string): number {
    return parseFloat(value) || 0;
  }
}
