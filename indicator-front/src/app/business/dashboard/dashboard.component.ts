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
import { AreaService } from '../../core/services/area.service';
import { IndicatorRecordsService } from '../../core/services/indicator-records.service';
import {DatePipe, NgClass, NgStyle} from '@angular/common';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  imports: [TooltipModule, FormsModule, KpiCardComponent, BarChartComponent, PieChartComponent, NgStyle, NgClass, DatePipe],
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly router = inject(Router);
  private readonly areaService = inject(AreaService);
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);

  areas: AreaDto[] = [];
  kpis: KpiDashboardDto[] = [];
  isLoading = true;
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

  showHelp = false;
  helpContent = {
    title: 'Dashboard de KPIs',
    icon: 'bi-bar-chart-fill',
    color: '#A8DAEE',
    html: `<p>Visualiza los principales indicadores de tu área. Selecciona el área y periodo para ver los KPIs correspondientes. Haz clic en el icono de ayuda de cada KPI para más información.</p>`
  };

  barChartData: any = null;
  barChartOptions: any = null;
  pieChartData: any = null;
  pieChartOptions: any = null;
  registrosEsteMes: number | null = null;
  executiveSummary: any = null;
  alerts: any[] = [];
  criticalIndicators: any[] = [];
  recentRecords: any[] = [];
  executiveLoading = true;
  alertsLoading = true;
  recordsLoading = true;

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadExecutiveSummary();
      this.loadAreas();
      this.loadKpis();
      this.loadAlerts();
      this.loadCriticalIndicators();
      this.loadRecentRecords();
      this.loadCharts();
    });
  }

  ngOnInit(): void {
    console.log('Dashboard: Iniciando ngOnInit');
    console.log('Dashboard: Usuario autenticado:', this.authorizationService.isAuthenticated());
    console.log('Dashboard: Usuario actual:', this.authorizationService.getCurrentUser());
    console.log('Dashboard: Token en localStorage:', localStorage.getItem('token'));
    
    this.isAdmin = this.authorizationService.isAdmin();
    this.isGestor = this.authorizationService.isGestor();
    this.userAreaIds = this.authorizationService.getUserAreaIds();
    
    console.log('Dashboard: Es admin:', this.isAdmin);
    console.log('Dashboard: Es gestor:', this.isGestor);
    console.log('Dashboard: IDs de áreas del usuario:', this.userAreaIds);
    
    if (!this.isAdmin && this.userAreaIds.length > 0) {
      this.selectedArea = this.userAreaIds[0];
    }
    
    console.log('Dashboard: Área seleccionada inicial:', this.selectedArea);
    
    this.loadExecutiveSummary();
    this.loadAreas();
    this.loadKpis();
    this.loadAlerts();
    this.loadCriticalIndicators();
    this.loadRecentRecords();
    this.loadCharts();
  }

  loadAreas(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = [{ id: 0, name: 'Todas las áreas', description: 'Ver todos los indicadores', createdDate: new Date().toISOString() }, ...response.data];
      },
      error: () => {
        this.areas = [];
      }
    });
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

  loadRegistrosEsteMes(): void {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const areaId = this.selectedArea || 0;
    this.dashboardService.getRecordsCountByAreaAndDate(areaId, from, to).subscribe({
      next: count => this.registrosEsteMes = count,
      error: () => this.registrosEsteMes = null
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
            legend: { position: 'bottom', labels: { color: '#222', font: { size: 14, weight: 'bold' } } },
            tooltip: { enabled: true },
            title: { display: false }
          }
        };
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.barChartData = null;
        this.pieChartData = null;
      }
    });
  }

  loadExecutiveSummary(): void {
    this.executiveLoading = true;
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    console.log('Dashboard: Iniciando carga de resumen ejecutivo');
    console.log('Dashboard: Fecha desde:', from);
    console.log('Dashboard: Fecha hasta:', to);
    
    this.dashboardService.getExecutiveSummary(from, to).subscribe({
      next: (res: any) => {
        console.log('Dashboard: Resumen ejecutivo recibido:', res);
        this.executiveSummary = res.data;
        this.executiveLoading = false;
        console.log('Dashboard: Resumen ejecutivo asignado:', this.executiveSummary);
      },
      error: (error) => {
        console.error('Dashboard: Error al cargar resumen ejecutivo:', error);
        this.executiveSummary = null;
        this.executiveLoading = false;
      }
    });
  }

  loadAlerts(): void {
    this.alertsLoading = true;
    this.dashboardService.getActiveAlerts().subscribe({
      next: (res: any) => {
        this.alerts = (res.data || []).filter((a: any) => a.severity === 'High' || a.severity === 'Critical');
        this.alertsLoading = false;
      },
      error: () => {
        this.alerts = [];
        this.alertsLoading = false;
      }
    });
  }

  loadCriticalIndicators(): void {
    this.dashboardService.getCriticalIndicators().subscribe({
      next: (res: any) => {
        this.criticalIndicators = res.data || [];
      },
      error: () => {
        this.criticalIndicators = [];
      }
    });
  }

  loadRecentRecords(): void {
    this.recordsLoading = true;
    this.indicatorRecordsService.getAllIndicatorRecords().subscribe({
      next: (res: any) => {
        this.recentRecords = (res.data || []).sort((a: any, b: any) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime()).slice(0, 5);
        this.recordsLoading = false;
      },
      error: () => {
        this.recentRecords = [];
        this.recordsLoading = false;
      }
    });
  }

  onAreaChange(areaId: number) {
    this.selectedArea = areaId;
    this.loadKpis();
    this.loadRegistrosEsteMes();
    this.loadCharts();
  }

  onPeriodoChange(periodoId: string) {
    this.selectedPeriodo = periodoId;
    this.loadKpis();
    this.loadRegistrosEsteMes();
    this.loadCharts();
  }

  toggleHelp() {
    this.showHelp = !this.showHelp;
  }

  // Métodos de autorización y helpers pueden quedarse igual
  isUser(): boolean {
    return this.authorizationService.isUser();
  }

  getCurrentUserRoleName(): string {
    return this.authorizationService.getCurrentUserRoleName();
  }

  getCurrentUserAreaNames(): string[] {
    return this.authorizationService.getCurrentUserAreaNames();
  }

  updateDashboardVisibility() {
    if (this.isUser()) {
      const userAreas = this.getCurrentUserAreaNames();
    }
  }

  getPastelColor(index: number): string {
    const palette = [
      '#A8DAEE',
      '#FFD970',
      '#D8D8FF',
      '#B6E0FE',
      '#E6F9F2',
      '#F3E8FF',
      '#FFE5B4',
      '#FFD6E0',
    ];
    return palette[index % palette.length];
  }

  // Métodos de hover y chart helpers pueden quedarse igual
  onKpiHover(event: MouseEvent) {
    const target = event.currentTarget as HTMLElement;
    target.style.transform = 'translateY(-5px)';
    target.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)';
  }

  onKpiLeave(event: MouseEvent) {
    const target = event.currentTarget as HTMLElement;
    target.style.transform = 'translateY(0)';
    target.style.boxShadow = '';
  }
}
