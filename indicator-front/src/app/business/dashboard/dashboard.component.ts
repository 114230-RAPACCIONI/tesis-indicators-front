// dashboard.component.ts
import {AfterViewInit, Component, inject, OnInit} from '@angular/core';
import {Chart, registerables} from 'chart.js';
import {NgOptimizedImage} from '@angular/common';
import {AuthorizationService} from '../../core/services/authorization.service';
import {HasPermissionDirective} from '../../core/directives/permission.directive';
import {BadgeComponent} from '../../shared/components/badges/badges.component';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import { AreaService } from '../../core/services/area.service';
import { IndicatorService } from '../../core/services/indicator.service';
import { IndicatorRecordsService } from '../../core/services/indicator-records.service';
import { AreaDto } from '../../core/models/area.model';
import { IndicatorDto } from '../../core/models/indicator.model';
import { IndicatorRecordDto } from '../../core/models/indicatorRecord.model';
import { ApiResponse } from '../../core/models/user.model';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  imports: [TooltipModule, FormsModule, BadgeComponent, RouterLink],
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, AfterViewInit {
  private readonly authorizationService = inject(AuthorizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly areaService = inject(AreaService);
  private readonly indicatorService = inject(IndicatorService);
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);
  private readonly router = inject(Router);

  // Datos reales del backend
  areas: AreaDto[] = [];
  indicators: IndicatorDto[] = [];
  indicatorRecords: IndicatorRecordDto[] = [];

  periodos = [
    { id: 'mes', label: 'Mes actual' },
    { id: 'trimestre', label: 'Trimestre' },
    { id: 'anio', label: 'Año' },
    { id: 'custom', label: 'Personalizado' }
  ];
  selectedArea = 0;
  selectedPeriodo = this.periodos[0].id;

  // KPIs dinámicos basados en datos reales
  kpis: any[] = [];
  isLoading = false;

  // Ayuda contextual
  showHelp = false;
  helpContent = {
    title: 'Dashboard de KPIs',
    icon: 'bi-bar-chart-fill',
    color: '#A8DAEE',
    html: `<p>Visualiza los principales indicadores de tu área. Selecciona el área y periodo para ver los KPIs correspondientes. Haz clic en el icono de ayuda de cada KPI para más información.</p>`
  };

  ngOnInit(): void {
    this.loadAreas();
    this.updateDashboardVisibility();
  }

  ngAfterViewInit(): void {
    this.initBarChart();
    this.initPieChart();
  }

  async loadAreas() {
    try {
      const response = await this.areaService.getAreas().toPromise();
      if (response?.data) {
        this.areas = response.data;
        if (this.areas.length > 0) {
          // Agregar opción "Todas las áreas" al inicio
          this.areas.unshift({ id: 0, name: 'Todas las áreas', description: 'Ver todos los indicadores', createdDate: new Date().toISOString() });
          this.selectedArea = 0; // Seleccionar "Todas las áreas" por defecto
          this.loadIndicators();
          this.loadIndicatorRecords();
        }
      }
    } catch (error) {
      console.error('Error cargando áreas:', error);
      // Si no hay áreas, usar datos mock para que el dashboard funcione
      this.areas = [
        { id: 0, name: 'Todas las áreas', description: 'Ver todos los indicadores', createdDate: new Date().toISOString() },
        { id: 1, name: 'Área 1', description: 'Descripción del área 1', createdDate: new Date().toISOString() },
        { id: 2, name: 'Área 2', description: 'Descripción del área 2', createdDate: new Date().toISOString() }
      ];
      this.selectedArea = 0;
      this.updateKPIs();
    }
  }

  async loadIndicators() {
    try {
      const response = await this.indicatorService.getIndicators().toPromise();
      if (response?.data) {
        // Solo filtrar por área si hay una área seleccionada válida
        if (this.selectedArea && this.selectedArea > 0) {
          this.indicators = response.data.filter(indicator =>
            indicator.area?.id === this.selectedArea
          );
        } else {
          this.indicators = response.data;
        }
        console.log(`Cargados ${this.indicators.length} indicadores para el área ${this.selectedArea}`);
        this.updateKPIs();
      } else {
        console.warn('No se recibieron datos de indicadores del backend');
        this.indicators = [];
        this.updateKPIs();
      }
    } catch (error) {
      console.error('Error cargando indicadores:', error);
      // Si no hay indicadores, usar array vacío
      this.indicators = [];
      this.updateKPIs();
    }
  }

  async loadIndicatorRecords() {
    try {
      const response = await this.indicatorRecordsService.getIndicatorRecords().toPromise();
      if (response?.data) {
        // Solo filtrar por área si hay una área seleccionada válida
        if (this.selectedArea && this.selectedArea > 0) {
          this.indicatorRecords = response.data.filter(record => {
            const indicator = this.indicators.find(ind => ind.id === record.indicatorId);
            return indicator && indicator.area?.id === this.selectedArea;
          });
        } else {
          this.indicatorRecords = response.data;
        }
        console.log(`Cargados ${this.indicatorRecords.length} registros para el área ${this.selectedArea}`);
        this.updateKPIs();
      } else {
        console.warn('No se recibieron datos de registros del backend');
        this.indicatorRecords = [];
        this.updateKPIs();
      }
    } catch (error) {
      console.error('Error cargando registros de indicadores:', error);
      // Si no hay registros, usar array vacío
      this.indicatorRecords = [];
      this.updateKPIs();
    }
  }

  updateKPIs() {
    // Siempre mostrar KPIs, incluso si no hay datos
    const totalIndicators = this.indicators.length;

    // Indicadores con datos recientes (últimos 7 días)
    const recentDate = new Date();
    recentDate.setDate(recentDate.getDate() - 7);
    const indicatorsWithRecentData = this.indicators.filter(indicator => {
      const hasRecentRecords = this.indicatorRecords.some(record =>
        record.indicatorId === indicator.id &&
        new Date(record.recordDate) >= recentDate
      );
      return hasRecentRecords;
    }).length;

    // Indicadores sin datos (requieren atención)
    const indicatorsWithoutData = totalIndicators - indicatorsWithRecentData;

    // Calcular cumplimiento de metas (simulado basado en registros)
    const indicatorsWithRecords = this.indicators.filter(indicator =>
      this.indicatorRecords.some(record => record.indicatorId === indicator.id)
    ).length;
    const complianceRate = totalIndicators > 0 ? Math.round((indicatorsWithRecords / totalIndicators) * 100) : 0;

    // Registros del mes actual vs mes anterior
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonthRecords = this.indicatorRecords.filter(record => {
      const recordDate = new Date(record.recordDate);
      return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear;
    }).length;

    const lastMonthRecords = this.indicatorRecords.filter(record => {
      const recordDate = new Date(record.recordDate);
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
      return recordDate.getMonth() === lastMonth && recordDate.getFullYear() === lastMonthYear;
    }).length;

    const recordsTrend = thisMonthRecords - lastMonthRecords;
    const recordsTrendText = recordsTrend >= 0 ? '+' + recordsTrend : recordsTrend.toString();

    // Usuarios activos (simulado - en un sistema real vendría del backend)
    const activeUsers = Math.min(thisMonthRecords, 5); // Simulado basado en actividad

    this.kpis = [
      {
        title: 'Indicadores Activos',
        value: totalIndicators,
        trend: totalIndicators > 0 ? '+' + totalIndicators : '0',
        icon: 'bi-clipboard-data-fill',
        color: '#A8DAEE', // Azul pastel
        help: 'Total de indicadores configurados en el sistema',
        navigationRoute: this.authorizationService.canViewIndicators() ? '/indicadores' : null
      },
      {
        title: 'Con Datos Recientes',
        value: indicatorsWithRecentData,
        trend: indicatorsWithRecentData > 0 ? '+' + indicatorsWithRecentData : '0',
        icon: 'bi-check-circle-fill',
        color: '#FFF6D6', // Amarillo pastel
        help: 'Indicadores con registros en los últimos 7 días',
        navigationRoute: this.authorizationService.canViewIndicators() ? '/indicadores' : null
      },
      {
        title: 'Sin Datos Recientes',
        value: indicatorsWithoutData,
        trend: indicatorsWithoutData > 0 ? '!' + indicatorsWithoutData : '0',
        icon: 'bi-exclamation-triangle-fill',
        color: '#F3E8FF', // Violeta pastel
        help: 'Indicadores que requieren atención inmediata',
        navigationRoute: this.authorizationService.canViewIndicators() ? '/indicadores' : null
      },
      {
        title: 'Cumplimiento de Metas',
        value: complianceRate + '%',
        trend: complianceRate >= 80 ? '+Alto' : complianceRate >= 60 ? '+Medio' : '+Bajo',
        icon: 'bi-target',
        color: '#B6E0FE', // Celeste claro
        help: 'Porcentaje de indicadores con registros completos',
        navigationRoute: this.authorizationService.canViewIndicatorRecords() ? '/registro-indicador' : null
      },
      {
        title: 'Registros del Mes',
        value: thisMonthRecords,
        trend: recordsTrendText,
        icon: 'bi-calendar-check-fill',
        color: '#E6F9F2', // Verde suave
        help: 'Total de registros ingresados este mes',
        navigationRoute: this.authorizationService.canViewIndicatorRecords() ? '/registro-indicador' : null
      },
      {
        title: 'Usuarios Activos',
        value: activeUsers,
        trend: activeUsers > 0 ? '+' + activeUsers : '0',
        icon: 'bi-people-fill',
        color: '#D8D8FF', // Lila pastel
        help: 'Usuarios que han registrado datos este mes',
        navigationRoute: this.authorizationService.canViewUsers() ? '/usuarios' : null
      }
    ];
  }

  toggleHelp() {
    this.showHelp = !this.showHelp;
  }

  async onAreaChange(areaId: number) {
    this.selectedArea = areaId;
    this.isLoading = true;
    // Limpiar datos actuales mientras se cargan los nuevos
    this.indicators = [];
    this.indicatorRecords = [];
    this.kpis = [];
    this.cdr.detectChanges();

    // Cargar datos de forma secuencial
    await this.loadIndicators();
    await this.loadIndicatorRecords();
    this.isLoading = false;
    this.cdr.detectChanges();
  }

  onPeriodoChange(periodoId: string) {
    this.selectedPeriodo = periodoId;
    this.updateKPIs();
    this.cdr.detectChanges();
  }

  // Métodos de autorización
  isAdmin(): boolean {
    return this.authorizationService.isAdmin();
  }

  isGestor(): boolean {
    return this.authorizationService.isGestor();
  }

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
    // Lógica para mostrar/ocultar elementos según permisos
    if (this.isUser()) {
      // Usuarios solo ven datos de sus áreas
      const userAreas = this.getCurrentUserAreaNames();
      // Filtrar áreas según permisos del usuario
    }
  }

  getPastelColor(index: number): string {
    const palette = [
      '#A8DAEE', // Azul pastel
      '#FFD970', // Amarillo pastel
      '#D8D8FF', // Violeta pastel
      '#B6E0FE', // Celeste claro
      '#E6F9F2', // Verde suave
      '#F3E8FF', // Lila pastel
      '#FFE5B4', // Naranja pastel
      '#FFD6E0', // Rosa pastel
    ];
    return palette[index % palette.length];
  }

  initBarChart() {
    const ctx = document.getElementById('barChart') as HTMLCanvasElement;
    if (!ctx) return;

    // Ejemplo: una sola serie, pero puedes adaptar para varias
    const data = [95, 92, 98, 94, 96, 90, 88];
    const labels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    const backgroundColors = data.map((_, i) => this.getPastelColor(i));

    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Asistencia',
          data: data,
          backgroundColor: backgroundColors,
          borderColor: backgroundColors,
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { display: false },
        },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: '#f3f7fa' }, beginAtZero: true }
        }
      }
    });
  }

  initPieChart() {
    const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
    if (!ctx) return;

    // Ejemplo: 3 sectores, puedes adaptar a tus datos
    const data = [45.4, 40.2, 14.4];
    const labels = ['Neonatología', 'Emergencias', 'Otros'];
    const backgroundColors = data.map((_, i) => this.getPastelColor(i));

    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: backgroundColors,
          borderWidth: 2,
          borderColor: '#fff',
        }]
      },
      options: {
        responsive: true,
        cutout: '70%',
        plugins: {
          legend: {
            display: false
          }
        }
      }
    });
  }

  // Métodos para efectos de hover en las tarjetas KPI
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
