// dashboard.component.ts
import { Component, inject, OnInit} from '@angular/core';
import {Chart, registerables} from 'chart.js';
import {AuthorizationService} from '../../core/services/authorization.service';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { FormsModule } from '@angular/forms';
import {Router, NavigationEnd} from '@angular/router';
import { filter } from 'rxjs/operators';
import { AreaDto } from '../../core/models/area.model';
import { DashboardService, KpiDashboardDto } from '../../core/services/dashboard.service';
import { forkJoin } from 'rxjs';
import { KpiCardComponent } from '../../shared/components/kpi-card/kpi-card.component';
import { BarChartComponent } from '../../shared/components/bar-chart/bar-chart.component';
import { PieChartComponent } from '../../shared/components/pie-chart/pie-chart.component';
import { ExecutiveSummaryComponent, ExecutiveSummaryData } from '../../shared/components/executive-summary/executive-summary.component';
import { AlertsPanelComponent, AlertData } from '../../shared/components/alerts-panel/alerts-panel.component';
import { CriticalIndicatorsComponent, CriticalIndicatorData } from '../../shared/components/critical-indicators/critical-indicators.component';
import { RecentActivityComponent, RecentActivityData } from '../../shared/components/recent-activity/recent-activity.component';
import { MaternalKpisComponent } from '../../shared/components/maternal-kpis/maternal-kpis.component';
import { AreaService } from '../../core/services/area.service';
import { IndicatorRecordsService } from '../../core/services/indicator-records.service';
import { UserDtoHelper } from '../../core/models/user.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  imports: [
    TooltipModule,
    FormsModule,
    KpiCardComponent,
    BarChartComponent,
    PieChartComponent,
    ExecutiveSummaryComponent,
    AlertsPanelComponent,
    CriticalIndicatorsComponent,
    RecentActivityComponent,
    MaternalKpisComponent
  ],
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly router = inject(Router);
  private readonly areaService = inject(AreaService);
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);

  // Datos principales
  areas: AreaDto[] = [];
  kpis: KpiDashboardDto[] = [];
  executiveSummary: ExecutiveSummaryData | null = null;
  alerts: AlertData[] = [];
  criticalIndicators: CriticalIndicatorData[] = [];
  recentActivities: RecentActivityData[] = [];

  // Estados de carga
  isLoading = true;
  executiveLoading = true;
  alertsLoading = true;
  criticalLoading = true;
  activitiesLoading = true;

  // Control de vistas
  showMaternalKpis = false;

  // Configuración del usuario
  userAreaIds: number[] = [];
  isAdmin: boolean = false;
  isGestor: boolean = false;
  selectedArea: number = 0;
  selectedPeriodo = 'mes';
  periodos = [
    { id: 'mes', label: 'Mes actual' },
    { id: 'trimestre', label: 'Trimestre' },
    { id: 'anio', label: 'Año' },
    { id: 'custom', label: 'Personalizado' }
  ];

  // Configuración de ayuda
  showHelp = false;
  helpContent = {
    title: 'Dashboard de KPIs',
    icon: 'bi-bar-chart-fill',
    color: '#A8DAEE',
    html: `<p>Visualiza los principales indicadores de tu área. Selecciona el área y periodo para ver los KPIs correspondientes. Haz clic en el icono de ayuda de cada KPI para más información.</p>`
  };

  // Datos de gráficos
  barChartData: any = null;
  barChartOptions: any = null;
  pieChartData: any = null;
  pieChartOptions: any = null;

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadDashboardData();
    });
  }

  ngOnInit(): void {
    this.loadUserData();
    this.loadAreas();
    this.loadDashboardData();
  }

  loadUserData(): void {
    const user = this.authorizationService.getCurrentUser();
    if (user) {
      // Obtener IDs de áreas del usuario
      this.userAreaIds = user.userAreas?.map(ua => ua.areaId) || [];

      // Verificar roles
      const roleName = user.role?.name || '';
      this.isAdmin = roleName === 'Administrador';
      this.isGestor = roleName === 'Gestor';
    }
  }

  loadAreas(): void {
    this.areaService.getAllAreas().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.areas = response.data;
        }
      },
      error: () => {
        this.areas = [];
      }
    });
  }

  loadDashboardData(): void {
    this.loadKpis();
    this.loadExecutiveSummary();
    this.loadAlerts();
    this.loadCriticalIndicators();
    this.loadRecentActivities();
    this.loadCharts();
  }

  loadKpis(): void {
    this.isLoading = true;
    console.log('Dashboard: Iniciando carga de KPIs');
    console.log('Dashboard: Área seleccionada:', this.selectedArea);
    console.log('Dashboard: Periodo seleccionado:', this.selectedPeriodo);

    this.dashboardService.getKpis(this.selectedArea, this.selectedPeriodo).subscribe({
      next: (kpis) => {
        console.log('Dashboard: KPIs recibidos del backend:', kpis);
        this.kpis = kpis || [];
        this.isLoading = false;
        console.log('Dashboard: KPIs asignados al componente:', this.kpis);
      },
      error: (error) => {
        console.error('Dashboard: Error al cargar KPIs:', error);
        this.kpis = [];
        this.isLoading = false;
      }
    });
  }

  loadExecutiveSummary(): void {
    this.executiveLoading = true;
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - 30);
    const toDate = new Date();

    this.dashboardService.getExecutiveSummary(fromDate, toDate).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.executiveSummary = response.data;
        }
        this.executiveLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar resumen ejecutivo:', error);
        this.executiveLoading = false;
      }
    });
  }

  loadAlerts(): void {
    this.alertsLoading = true;
    this.dashboardService.getActiveAlerts().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Convertir los datos al formato esperado por AlertData
          this.alerts = response.data.map((alert: any) => ({
            id: alert.id,
            indicatorName: alert.indicatorName,
            message: alert.message,
            severity: alert.severity as 'Critical' | 'High' | 'Medium' | 'Low',
            date: alert.date,
            areaName: alert.areaName
          }));
        }
        this.alertsLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar alertas:', error);
        this.alertsLoading = false;
      }
    });
  }

  loadCriticalIndicators(): void {
    this.criticalLoading = true;
    this.dashboardService.getCriticalIndicators().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Convertir los datos al formato esperado por CriticalIndicatorData
          this.criticalIndicators = response.data.map((indicator: any) => ({
            id: indicator.id,
            name: indicator.name,
            value: indicator.value,
            target: indicator.target,
            status: indicator.status as 'Critical' | 'Warning' | 'Good',
            priority: indicator.priority as 'High' | 'Medium' | 'Low',
            areaName: indicator.areaName,
            unit: indicator.unit
          }));
        }
        this.criticalLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar indicadores críticos:', error);
        this.criticalLoading = false;
      }
    });
  }

  loadRecentActivities(): void {
    this.activitiesLoading = true;
    // Usar el servicio de registros para obtener actividad reciente
    this.indicatorRecordsService.getPagedIndicatorRecords(1, 10).subscribe({
      next: (response) => {
        if (response.items) {
          this.recentActivities = response.items.map(record => ({
            id: record.id || 0,
            indicatorName: record.indicatorName || 'Indicador',
            areaName: record.indicatorName || 'Área',
            value: record.total,
            unit: '%',
            recordDate: record.recordDate,
            userName: record.userFullName
          }));
        }
        this.activitiesLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar actividad reciente:', error);
        this.activitiesLoading = false;
      }
    });
  }

  loadCharts(): void {
    this.isLoading = true;
    forkJoin({
      asistencia: this.dashboardService.getIndicatorTrends(1, 7),
      distribucion: this.dashboardService.compareAreas([1,2,3], new Date(new Date().setDate(1)), new Date())
    }).subscribe({
      next: ({ asistencia, distribucion }) => {
        const trendData = asistencia.data || [];
        this.barChartData = {
          labels: trendData.map((d: any) => d.date),
          datasets: [
            {
              label: 'Asistencia',
              data: trendData.map((d: any) => d.value),
              backgroundColor: [
                '#1976d2', '#43a047', '#fbc02d', '#e53935', '#8e24aa', '#00bcd4', '#f57c00'
              ],
              borderRadius: 12,
              borderSkipped: false,
              barPercentage: 0.7,
              categoryPercentage: 0.6
            }
          ]
        };
        this.barChartOptions = {
          responsive: true,
          plugins: {
            legend: { display: false },
            tooltip: { enabled: true },
            title: { display: false }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              grid: { color: '#f5f5f5' },
              ticks: { color: '#888', font: { size: 13 } }
            },
            x: {
              grid: { display: false },
              ticks: { color: '#1976d2', font: { weight: 'bold', size: 13 } }
            }
          }
        };
        const compData = distribucion.data || { areas: [], data: [[]] };
        this.pieChartData = {
          labels: compData.areas,
          datasets: [
            {
              data: (compData.data && compData.data.length > 0) ? compData.data[0] : [],
              backgroundColor: ['#1976d2', '#43a047', '#fbc02d', '#e53935', '#8e24aa', '#00bcd4', '#f57c00'],
              borderWidth: 2,
              borderColor: '#fff',
              hoverOffset: 8
            }
          ]
        };
        this.pieChartOptions = {
          responsive: true,
          plugins: {
            legend: { position: 'bottom' },
            tooltip: { enabled: true }
          }
        };
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar gráficos:', error);
        this.isLoading = false;
      }
    });
  }

  onAreaChange(): void {
    this.loadKpis();
  }

  onPeriodoChange(): void {
    this.loadKpis();
  }

  onKpiHover(event: MouseEvent): void {
    // Lógica para hover en KPIs
  }

  onKpiLeave(event: MouseEvent): void {
    // Lógica para salir del hover en KPIs
  }

  /**
   * Alterna la vista de KPIs de maternidad
   */
  toggleMaternalKpis(): void {
    this.showMaternalKpis = !this.showMaternalKpis;
  }
}
