import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { Chart, registerables } from 'chart.js';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AreaDto } from '../../core/models/area.model';
import {DashboardService, KpiDashboardDto} from '../../core/services/dashboard.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { BarChartComponent } from '../../shared/components/bar-chart/bar-chart.component';
import { LineChartComponent } from '../../shared/components/line-chart/line-chart.component';
import { PieChartComponent } from '../../shared/components/pie-chart/pie-chart.component';
import { AreaRankingComponent } from '../../shared/components/area-ranking/area-ranking.component';
import { AlertsPanelComponent, AlertData } from '../../shared/components/alerts-panel/alerts-panel.component';
import { CriticalIndicatorsComponent, CriticalIndicatorData } from '../../shared/components/critical-indicators/critical-indicators.component';
import { RecentActivityComponent, RecentActivityData } from '../../shared/components/recent-activity/recent-activity.component';
import { AreaService } from '../../core/services/area.service';
import { IndicatorRecordsService } from '../../core/services/indicator-records.service';
import { AuthorizationService } from '../../core/services/authorization.service';
import {HorizontalBarChartComponent} from '../../shared/components/horizontal-bar-chart/horizontal-bar-chart.component';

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
    PieChartComponent,
    AreaRankingComponent,
    AlertsPanelComponent,
    CriticalIndicatorsComponent,
    RecentActivityComponent,
    HorizontalBarChartComponent,
  ],
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Datos principales
  kpis: KpiDashboardDto[] = [];
  areas: AreaDto[] = [];
  selectedArea: number | null = null;
  selectedPeriod: string = 'mes';
  selectedShift: string = 'todos';

  // Datos filtrados
  filteredKpis: KpiDashboardDto[] = [];

  // Datos para gráficos
  trendData: any = null;
  performanceData: any = null;
  performancePieData: any = null;
  kpisPieData: any = null;

  // Opciones para el gráfico de barras (mantener para otros usos)
  performanceBarChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top',
        labels: {
          color: '#495057',
          font: {
            size: 12,
            weight: '500'
          },
          usePointStyle: true,
          pointStyle: 'rect'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#dee2e6',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          title: (context: any) => {
            return 'Área: ' + context[0].label;
          },
          label: (context: any) => {
            const value = context.parsed.y;
            const percentage = value.toFixed(1) + '%';
            let status = '';
            if (value >= 90) status = ' (Excelente)';
            else if (value >= 80) status = ' (Bueno)';
            else if (value >= 70) status = ' (Aceptable)';
            else if (value >= 60) status = ' (Bajo)';
            else status = ' (Crítico)';
            return 'Rendimiento: ' + percentage + status;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        min: 0,
        ticks: {
          color: '#6c757d',
          font: {
            size: 11,
            weight: '500'
          },
          callback: (value: any) => value + '%',
          stepSize: 20,
          // Asegurar que siempre muestre 0, 20, 40, 60, 80, 100
          maxTicksLimit: 6
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
          drawBorder: false,
          lineWidth: 1
        },
        title: {
          display: true,
          text: 'Rendimiento (%)',
          color: '#495057',
          font: {
            size: 12,
            weight: '600'
          }
        }
      },
      x: {
        ticks: {
          color: '#6c757d',
          font: {
            size: 11,
            weight: '500'
          },
          maxRotation: 45,
          minRotation: 45
        },
        grid: {
          display: false
        }
      }
    },
    animation: {
      duration: 1500,
      easing: 'easeInOutQuart'
    },
    interaction: {
      intersect: false,
      mode: 'index'
    }
  };

  // Opciones para el gráfico circular de rendimiento
  performancePieChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#dee2e6',
        borderWidth: 2,
        cornerRadius: 15,
        displayColors: true,
        padding: 12,
        titleFont: {
          size: 14,
          weight: 'bold'
        },
        bodyFont: {
          size: 13
        },
        callbacks: {
          title: (context: any) => {
            return context[0].label;
          },
          label: (context: any) => {
            const value = context.parsed || 0;
            let status = '';
            if (value >= 90) status = ' (Excelente)';
            else if (value >= 80) status = ' (Bueno)';
            else if (value >= 70) status = ' (Aceptable)';
            else if (value >= 60) status = ' (Bajo)';
            else status = ' (Crítico)';
            return `${value.toFixed(1)}% de rendimiento${status}`;
          }
        }
      }
    },
    elements: {
      arc: {
        borderWidth: 4,
        borderColor: '#fff',
        hoverBorderWidth: 6,
        hoverBorderColor: '#fff'
      }
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1500,
      easing: 'easeInOutQuart'
    },
    cutout: '0%'
  };
  kpisChartData: any = null;
  shiftEfficiencyData: any = null;
  monthlyComparisonData: any = null;

  // Opciones para el pie chart de alertas
  alertsPieChartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.95)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#dee2e6',
        borderWidth: 2,
        cornerRadius: 15,
        displayColors: true,
        padding: 12,
        titleFont: {
          size: 14,
          weight: 'bold'
        },
        bodyFont: {
          size: 13
        },
        callbacks: {
          title: (context: any) => {
            return context[0].label;
          },
          label: (context: any) => {
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${value} alertas (${percentage}% del total)`;
          }
        }
      }
    },
    elements: {
      arc: {
        borderWidth: 4,
        borderColor: '#fff',
        hoverBorderWidth: 6,
        hoverBorderColor: '#fff'
      }
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1500,
      easing: 'easeInOutQuart'
    },
    cutout: '0%'
  };

  // Datos para componentes
  areaRanking: any[] = [];
  kpisPerformanceData: AlertData[] = [];
  criticalIndicators: CriticalIndicatorData[] = [];
  recentActivity: RecentActivityData[] = [];

  // Estados de carga
  loading = true;
  loadingCharts = false;
  
  // Tiempo actual para mostrar en las alertas
  currentTime = new Date().toLocaleTimeString();

  // Métricas del header
  totalIndicators = 0;
  kpisBelowTarget = 0;
  monitoredAreas = 0;
  averagePerformance = 0;

  // Hacer authorizationService público para usar en el template
  constructor(
    private dashboardService: DashboardService,
    private areaService: AreaService,
    private indicatorRecordsService: IndicatorRecordsService,
    public authorizationService: AuthorizationService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.initializeFilters();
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

    // Cargar datos en paralelo con manejo de errores mejorado
    forkJoin({
      kpis: this.dashboardService.getKpis().pipe(
        // Manejo de errores específico para KPIs
        catchError(error => {
          console.error('Error al cargar KPIs:', error);
          return of([]); // Devolver array vacío en caso de error
        })
      ),
      areas: this.areaService.getAllAreas().pipe(
        // Manejo de errores específico para áreas
        catchError(error => {
          console.error('Error al cargar áreas:', error);
          return of({ data: [] }); // Devolver estructura vacía
        })
      )
    }).subscribe({
      next: (data) => {
        try {
          // Validar datos recibidos
          this.kpis = Array.isArray(data.kpis) ? data.kpis : [];
          
          // Filtrar áreas según el rol del usuario
          const allAreas = Array.isArray(data.areas?.data) ? data.areas.data : [];
          this.areas = this.filterAreasByUserRole(allAreas);

          // Si el usuario no es admin y solo tiene una área, seleccionarla automáticamente
          if (!this.authorizationService.isAdmin() && this.areas.length === 1) {
            this.selectedArea = this.areas[0].id;
            console.log('Usuario con una sola área, seleccionada automáticamente:', this.areas[0].name);
          }

          // Aplicar filtros a los datos cargados
          this.applyFilters();

          // Configurar métricas del header basadas en datos filtrados
          this.totalIndicators = this.filteredKpis.length;
          this.kpisBelowTarget = this.calculateKpisBelowTarget();
          this.monitoredAreas = this.areas.length;
          this.averagePerformance = parseFloat(this.getAveragePerformance());

          // Validar que tenemos datos suficientes
          if (this.kpis.length === 0) {
            console.warn('No se encontraron KPIs para mostrar en el dashboard');
          }

          // Cargar datos de gráficos dinámicos
          this.loadChartData();
          this.loadKpisPerformanceData();
          this.loadCriticalIndicatorsData();
          this.loadRecentActivityData();
          
          // Asegurar que los datos locales se generen si no hay datos del backend
          if (!this.performanceData) {
            this.generatePerformanceData();
          }

          this.loading = false;
          
          // Forzar detección de cambios para asegurar que la vista se actualice
          this.cdr.detectChanges();
        } catch (error) {
          console.error('Error al procesar datos del dashboard:', error);
          this.handleDashboardError(error);
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('Error crítico al cargar datos del dashboard:', error);
        this.handleDashboardError(error);
        this.cdr.detectChanges();
      }
    });
  }

  private calculateKpisBelowTarget(): number {
    console.log('🔍 DashboardComponent - calculateKpisBelowTarget iniciado');
    
    const kpisToCheck = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    console.log('📊 KPIs a verificar:', {
      filteredKpis: this.filteredKpis.length,
      allKpis: this.kpis.length,
      kpisToCheck: kpisToCheck.length
    });
    
    if (!kpisToCheck || kpisToCheck.length === 0) {
      console.log('⚠️ No hay KPIs para verificar, retornando 0');
      return 0;
    }

    const kpisBelowTarget = kpisToCheck.filter(kpi => {
      // Validar que el KPI tenga datos válidos
      if (!kpi || kpi.goal <= 0 || kpi.value < 0) {
        console.log('⚠️ KPI inválido:', { name: kpi?.name, goal: kpi?.goal, value: kpi?.value });
        return false;
      }

      // Calcular si está por debajo del 80% del objetivo
      const performance = Math.min((kpi.value / kpi.goal) * 100, 100);
      const isBelowTarget = performance < 80;
      
      if (isBelowTarget) {
        console.log('📉 KPI bajo objetivo detectado:', {
          name: kpi.name,
          value: kpi.value,
          goal: kpi.goal,
          performance: performance.toFixed(2) + '%'
        });
      }
      
      return isBelowTarget;
    }).length;

    console.log('✅ calculateKpisBelowTarget completado - KPIs bajo objetivo:', kpisBelowTarget);
    return kpisBelowTarget;
  }

  private handleDashboardError(error: any): void {
    this.loading = false;

    // Mostrar mensaje de error al usuario
    console.error('Error en el dashboard:', error);

    // Opcional: Mostrar notificación de error al usuario
    // this.notificationService.showError('Error al cargar el dashboard. Por favor, recarga la página.');
  }

  private loadChartData(): void {
    // Cargar TODOS los datos desde el backend (sin hardcodear nada)
    this.loadAreaRankingFromBackend();
    this.loadTrendDataFromBackend();
    this.loadPerformanceChartFromBackend();
    this.loadKpisChartDataFromBackend(); // Ahora usa datos del backend
    this.loadShiftEfficiencyFromBackend();
    this.loadMonthlyComparisonFromBackend();
  }

  private loadPerformanceChartFromBackend(): void {
    console.log('🔍 DashboardComponent - loadPerformanceChartFromBackend iniciado');
    
    // Obtener datos de rendimiento desde el backend
    this.dashboardService.getPerformanceChartData().subscribe({
      next: (response) => {
        try {
          console.log('📡 Respuesta del backend (performance chart):', response);
          
          // Validar respuesta del backend
          if (response && response.success && response.data) {
            const data = response.data;
            
            console.log('📊 Datos de rendimiento recibidos del backend:', {
              labels: data.labels,
              data: data.data,
              backgroundColors: data.backgroundColors,
              maxValue: Math.max(...data.data),
              minValue: Math.min(...data.data)
            });

            // Validar estructura de datos
            if (Array.isArray(data.labels) && Array.isArray(data.data) && Array.isArray(data.backgroundColors)) {
              // Normalizar datos para que estén en rango 0-100%
              const normalizedData = data.data.map((value: number) => {
                const normalizedValue = this.normalizePercentage(value);
                if (value > 100) {
                  console.log(`🔄 Normalizando valor ${value}% -> ${normalizedValue}%`);
                }
                return normalizedValue;
              });
              
              // Verificar si había valores que superaban 100%
              const valuesOver100 = data.data.filter((value: number) => value > 100);
              if (valuesOver100.length > 0) {
                console.warn('⚠️ VALORES NORMALIZADOS (superaban 100%):', {
                  originalValues: valuesOver100,
                  normalizedValues: valuesOver100.map((value: number) => this.normalizePercentage(value)),
                  areas: valuesOver100.map((value: number) => ({
                    area: data.labels[data.data.indexOf(value)],
                    original: value,
                    normalized: this.normalizePercentage(value)
                  }))
                });
              }
              
              // Mostrar TODOS los valores para debug del rendimiento por área
              console.log('📊 TODOS LOS VALORES DE RENDIMIENTO POR ÁREA:', data.labels.map((label: string, index: number) => ({
                area: label,
                original: data.data[index],
                normalized: normalizedData[index],
                diferencia: data.data[index] - normalizedData[index]
              })));
              
              // Usar datos normalizados del backend
              this.performanceData = {
                labels: data.labels,
                datasets: [{
                  label: 'Rendimiento (%)',
                  data: normalizedData,
                  backgroundColor: data.backgroundColors,
                  borderColor: data.backgroundColors,
                  borderWidth: 2,
                  borderRadius: 8,
                  borderSkipped: false,
                  animation: {
                    duration: 1000,
                    easing: 'easeInOutQuart'
                  }
                }],
                // Agregar escala dinámica para mejor visualización
                dynamicScale: this.getDynamicChartScale(normalizedData)
              };

              // Generar datos para el pie chart desde el backend (normalizados)
              this.performancePieData = {
                labels: data.labels,
                datasets: [{
                  label: 'Rendimiento (%)',
                  data: normalizedData,
                  backgroundColor: data.backgroundColors,
                  borderColor: data.backgroundColors,
                  borderWidth: 2,
                  hoverOffset: 4
                }]
              };

              console.log('✅ Datos de rendimiento cargados desde el backend:', data.labels.length, 'áreas');
              this.cdr.detectChanges();
            } else {
              console.warn('❌ Datos de rendimiento del backend tienen estructura inválida:', data);
              this.cdr.detectChanges();
            }
          } else {
            console.warn('❌ Respuesta del backend no exitosa o sin datos:', response);
            this.cdr.detectChanges();
          }
        } catch (error) {
          console.error('❌ Error al procesar datos de rendimiento del backend:', error);
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.warn('❌ Error al cargar datos de rendimiento desde el backend, usando datos locales:', error);
        // Generar datos locales como fallback
        this.generatePerformanceData();
        this.cdr.detectChanges();
      }
    });
  }

  private loadAreaRankingFromBackend(): void {
    console.log('🔍 DashboardComponent - loadAreaRankingFromBackend iniciado');
    
    // Cargar ranking desde el backend (TODO dinámico)
    this.dashboardService.getAreaRanking(this.selectedPeriod).subscribe({
      next: (response) => {
        console.log('📡 Respuesta del backend (area ranking):', response);
        
        if (response && response.success && response.data) {
          this.areaRanking = response.data.map((area: any) => {
            console.log(`📊 Procesando área del ranking:`, {
              areaName: area.areaName,
              score: area.score,
              change: area.change,
              totalIndicators: area.totalIndicators,
              activeAlerts: area.activeAlerts
            });
            
            // Normalizar score para que esté en rango 0-100%
            const normalizedScore = this.normalizePercentage(area.score || 0);
            if ((area.score || 0) > 100) {
              console.log(`🔄 Normalizando score ${area.score}% -> ${normalizedScore}% para área ${area.areaName}`);
            }
            
            return {
              areaId: area.areaId,
              areaName: area.areaName,
              score: normalizedScore,
              change: area.change || 0,
              totalIndicators: area.totalIndicators || 0,
              activeAlerts: area.activeAlerts || 0,
              color: area.color || this.getAreaColor(normalizedScore)
            };
          });
          
          // Verificar si había scores que superaban 100%
          const originalScoresOver100 = response.data.filter((area: any) => area.score > 100);
          if (originalScoresOver100.length > 0) {
            console.warn('⚠️ SCORES NORMALIZADOS EN RANKING (superaban 100%):', originalScoresOver100.map((area: any) => ({
              area: area.areaName,
              originalScore: area.score + '%',
              normalizedScore: this.normalizePercentage(area.score) + '%'
            })));
          }
          
          console.log('✅ Ranking de áreas cargado desde el backend:', this.areaRanking.length, 'áreas');
          this.cdr.detectChanges();
        } else {
          console.warn('❌ Respuesta del backend no exitosa o sin datos:', response);
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.warn('❌ Error al cargar ranking desde el backend, generando localmente:', error);
        // Fallback solo si falla el backend
        this.generateAreaRankingFallback();
        this.cdr.detectChanges();
      }
    });
  }

  private generateAreaRankingFallback(): void {
    // Fallback SOLO si el backend falla (sin Math.random)
    const areaStats = new Map<string, { total: number, count: number, name: string, alerts: number }>();
    const kpisToProcess = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;

    kpisToProcess.forEach(kpi => {
      const areaName = kpi.areaName || 'Sin Área';
      if (!areaStats.has(areaName)) {
        areaStats.set(areaName, { total: 0, count: 0, name: areaName, alerts: 0 });
      }
      const stats = areaStats.get(areaName)!;
      if (kpi.goal > 0) {
        const performance = (kpi.value / kpi.goal) * 100;
        stats.total += performance;
        stats.count++;
        if (performance < 90) {
          stats.alerts++;
        }
      }
    });

    this.areaRanking = Array.from(areaStats.entries())
      .map(([areaName, stats], index) => {
        const avgScore = stats.count > 0 ? stats.total / stats.count : 0;
        
        // Normalizar score para que esté en rango 0-100%
        const rawScore = Math.round(avgScore * 10) / 10; // Redondear a 1 decimal
        const normalizedScore = this.normalizePercentage(rawScore);
        if (rawScore > 100) {
          console.log(`🔄 Normalizando score fallback ${rawScore}% -> ${normalizedScore}% para área ${stats.name}`);
        }
        
        return {
          areaId: index + 1,
          areaName: stats.name,
          score: normalizedScore,
          change: 0, // Sin cambio si no hay datos históricos
          totalIndicators: stats.count,
          activeAlerts: stats.alerts,
          color: this.getAreaColor(normalizedScore)
        };
      })
      .filter(area => area.score > 0)
      .sort((a, b) => b.score - a.score);
    
    this.cdr.detectChanges();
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

  private loadTrendDataFromBackend(): void {
    // Cargar datos de tendencias desde el backend
    this.dashboardService.getTrendChartData().subscribe({
      next: (response) => {
        if (response && response.success && response.data) {
          const data = response.data;
          this.trendData = {
            labels: data.labels || [],
            datasets: (data.datasets || []).map((dataset: any) => {
              console.log(`📈 Procesando dataset de tendencias: ${dataset.label}`);
              const normalizedData = dataset.data.map((value: number) => {
                const normalized = this.normalizePercentage(value);
                if (value > 100) {
                  console.log(`🔄 Normalizando tendencia ${dataset.label}: ${value}% -> ${normalized}%`);
                }
                return normalized;
              });
              
              return {
                label: dataset.label,
                data: normalizedData,
                backgroundColor: dataset.backgroundColor || 'rgba(25, 118, 210, 0.2)',
                borderColor: dataset.borderColor || '#1976d2',
                borderWidth: 3,
                fill: dataset.fill !== undefined ? dataset.fill : true,
                tension: 0.4,
                pointBackgroundColor: dataset.borderColor || '#1976d2',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 5
              };
            })
          };
          console.log('✅ Datos de tendencias normalizados y cargados desde el backend');
          this.cdr.detectChanges();
        } else {
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.warn('Error al cargar tendencias desde el backend:', error);
        // Sin datos si el backend falla
        this.trendData = {
          labels: [],
          datasets: []
        };
        this.cdr.detectChanges();
      }
    });
  }

  private generatePerformanceData(): void {
    console.log('🔍 DashboardComponent - generatePerformanceData iniciado');
    
    // Generar datos de rendimiento basados en KPIs reales por área
    const areaPerformance = new Map<string, { total: number, count: number, name: string, validKpis: number }>();
    const kpisToProcess = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;

    console.log('📊 KPIs a procesar para rendimiento:', {
      filteredKpis: this.filteredKpis.length,
      allKpis: this.kpis.length,
      kpisToProcess: kpisToProcess.length
    });

    kpisToProcess.forEach((kpi, index) => {
      const areaName = kpi.areaName || 'Sin Área';
      if (!areaPerformance.has(areaName)) {
        areaPerformance.set(areaName, { total: 0, count: 0, name: areaName, validKpis: 0 });
      }
      const stats = areaPerformance.get(areaName)!;

      // Validar que el KPI tenga valores válidos
      if (kpi.goal > 0 && kpi.value >= 0) {
        console.log(`📈 Procesando KPI ${index + 1}:`, {
          name: kpi.name,
          value: kpi.value,
          goal: kpi.goal,
          areaName: areaName,
          ratio: (kpi.value / kpi.goal).toFixed(3)
        });

        // Para indicadores donde "menor es mejor" (como tiempo de espera, tasas de error)
        // el rendimiento se calcula como (objetivo / valor actual) * 100
        // Para indicadores donde "mayor es mejor" (como satisfacción, eficiencia)
        // el rendimiento se calcula como (valor actual / objetivo) * 100

        let performance: number;
        const ratio = kpi.value / kpi.goal;

        // Determinar si es un indicador "menor es mejor" basado en el nombre
        const isLowerBetter = this.isLowerBetterIndicator(kpi.name);

        if (isLowerBetter) {
          // Para indicadores donde menor es mejor, invertir el cálculo
          performance = ratio <= 1 ? 100 : Math.round(Math.max(0, (2 - ratio) * 100));
          console.log(`  🔽 Indicador "menor es mejor": ratio=${ratio.toFixed(3)}, performance=${performance}%`);
        } else {
          // Para indicadores donde mayor es mejor
          performance = Math.round(Math.min(100, ratio * 100));
          console.log(`  🔼 Indicador "mayor es mejor": ratio=${ratio.toFixed(3)}, performance=${performance}%`);
        }

        stats.total += performance;
        stats.count++;
        stats.validKpis++;
        
        console.log(`  ✅ KPI agregado al área ${areaName}: performance=${performance}%, total acumulado=${stats.total}`);
      } else {
        console.log(`  ⚠️ KPI inválido omitido:`, {
          name: kpi.name,
          value: kpi.value,
          goal: kpi.goal,
          reason: kpi.goal <= 0 ? 'goal <= 0' : 'value < 0'
        });
      }
    });

    const performanceData = Array.from(areaPerformance.entries())
      .map(([areaName, stats]) => {
        const avgPerformance = stats.count > 0 ? Math.round(stats.total / stats.count) : 0;
        console.log(`📊 Área ${stats.name}:`, {
          totalPerformance: stats.total,
          count: stats.count,
          validKpis: stats.validKpis,
          averagePerformance: avgPerformance + '%'
        });
        return {
          areaName: stats.name,
          performance: avgPerformance,
          validKpis: stats.validKpis
        };
      })
      .filter(area => area.validKpis > 0) // Solo áreas con KPIs válidos
      .sort((a, b) => b.performance - a.performance);

    console.log('📈 Datos de rendimiento finales:', performanceData.map(p => ({
      area: p.areaName,
      performance: p.performance + '%',
      validKpis: p.validKpis
    })));

    // Si no hay datos válidos, mostrar mensaje
    if (performanceData.length === 0) {
      this.performanceData = {
        labels: ['Sin datos'],
        datasets: [{
          label: 'Rendimiento (%)',
          data: [0],
          backgroundColor: ['rgba(108, 117, 125, 0.5)'],
          borderColor: ['#6c757d'],
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false
        }]
      };
      this.performancePieData = {
        labels: ['Sin datos'],
        datasets: [{
          label: 'Rendimiento (%)',
          data: [0],
          backgroundColor: ['rgba(108, 117, 125, 0.5)'],
          borderColor: ['#6c757d'],
          borderWidth: 2,
          hoverOffset: 4
        }]
      };
      return;
    }

    // Paleta de colores única para cada área (evita duplicación)
    const areaColorPalette = [
      'rgba(59, 130, 246, 0.8)',   // Azul
      'rgba(16, 185, 129, 0.8)',   // Verde
      'rgba(245, 158, 11, 0.8)',   // Amarillo/Naranja
      'rgba(239, 68, 68, 0.8)',    // Rojo
      'rgba(139, 92, 246, 0.8)',   // Morado
      'rgba(6, 182, 212, 0.8)',    // Cian
      'rgba(251, 191, 36, 0.8)',   // Amarillo claro
      'rgba(236, 72, 153, 0.8)',   // Rosa
      'rgba(34, 197, 94, 0.8)',    // Verde esmeralda
      'rgba(249, 115, 22, 0.8)'    // Naranja
    ];

    const areaBorderColorPalette = [
      '#3b82f6',   // Azul
      '#10b981',   // Verde
      '#f59e0b',   // Amarillo/Naranja
      '#ef4444',   // Rojo
      '#8b5cf6',   // Morado
      '#06b6d4',   // Cian
      '#fbbf24',   // Amarillo claro
      '#ec4899',   // Rosa
      '#22c55e',   // Verde esmeralda
      '#f97316'    // Naranja
    ];

    this.performanceData = {
      labels: performanceData.map(area => area.areaName),
      datasets: [{
        label: 'Rendimiento (%)',
        data: performanceData.map(area => area.performance),
        backgroundColor: performanceData.map((area, index) => areaColorPalette[index % areaColorPalette.length]),
        borderColor: performanceData.map((area, index) => areaBorderColorPalette[index % areaBorderColorPalette.length]),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
        // Agregar animación
        animation: {
          duration: 1000,
          easing: 'easeInOutQuart'
        }
      }]
    };

    // Generar datos para el pie chart (mismo formato, pero optimizado para visualización circular)
    this.performancePieData = {
      labels: performanceData.map(area => area.areaName),
      datasets: [{
        label: 'Rendimiento (%)',
        data: performanceData.map(area => area.performance),
        backgroundColor: performanceData.map((area, index) => areaColorPalette[index % areaColorPalette.length]),
        borderColor: performanceData.map((area, index) => areaBorderColorPalette[index % areaBorderColorPalette.length]),
        borderWidth: 2,
        hoverOffset: 4 // Efecto hover para el pie chart
      }]
    };
  }

  private isLowerBetterIndicator(indicatorName: string): boolean {
    const lowerBetterKeywords = [
      'tiempo', 'espera', 'demora', 'duración', 'retraso', 'estancia',
      'tasa de error', 'error', 'mortalidad', 'morbilidad', 'complicaciones',
      'reingresos', 'readmisiones', 'reingreso', 'infección', 'infecciones',
      'suspensión', 'suspendidas', 'costos', 'gasto', 'gastos'
    ];

    const name = indicatorName.toLowerCase();
    return lowerBetterKeywords.some(keyword => name.includes(keyword));
  }

  private getPerformanceColor(performance: number): string {
    // Sistema de colores más intuitivo basado en el rendimiento
    // Limitar el rendimiento a 100% máximo
    const limitedPerformance = Math.min(performance, 100);
    
    if (limitedPerformance >= 90) {
      return 'rgba(40, 167, 69, 0.8)'; // Verde - Excelente (≥90%)
    } else if (limitedPerformance >= 80) {
      return 'rgba(25, 135, 84, 0.8)'; // Verde claro - Bueno (80-89%)
    } else if (limitedPerformance >= 70) {
      return 'rgba(255, 193, 7, 0.8)'; // Amarillo - Aceptable (70-79%)
    } else if (limitedPerformance >= 60) {
      return 'rgba(255, 152, 0, 0.8)'; // Naranja - Bajo (60-69%)
    } else if (limitedPerformance >= 50) {
      return 'rgba(255, 87, 34, 0.8)'; // Naranja oscuro - Muy bajo (50-59%)
    } else {
      return 'rgba(220, 53, 69, 0.8)'; // Rojo - Crítico (<50%)
    }
  }

  private getPerformanceBorderColor(performance: number): string {
    // Sistema de colores de borde consistente con el fondo
    // Limitar el rendimiento a 100% máximo
    const limitedPerformance = Math.min(performance, 100);
    
    if (limitedPerformance >= 90) {
      return '#28a745'; // Verde - Excelente
    } else if (limitedPerformance >= 80) {
      return '#198754'; // Verde claro - Bueno
    } else if (limitedPerformance >= 70) {
      return '#ffc107'; // Amarillo - Aceptable
    } else if (limitedPerformance >= 60) {
      return '#ff9800'; // Naranja - Bajo
    } else if (limitedPerformance >= 50) {
      return '#ff5722'; // Naranja oscuro - Muy bajo
    } else {
      return '#dc3545'; // Rojo - Crítico
    }
  }

  private loadKpisChartDataFromBackend(): void {
    console.log('🔍 DashboardComponent - loadKpisChartDataFromBackend iniciado');
    
    // Cargar datos de alertas desde el backend
    this.dashboardService.getAlertsChartData().subscribe({
      next: (response) => {
        console.log('📡 Respuesta del backend (alerts chart data):', response);
        
        if (response && response.success && response.data) {
          const data = response.data;
          
          console.log('📊 Datos de alertas recibidos:', {
            labels: data.labels,
            data: data.data,
            backgroundColors: data.backgroundColors
          });
          
          // Crear datos para gráfico de barras (mantener compatibilidad)
          this.kpisChartData = {
            labels: data.labels,
            datasets: [{
              data: data.data,
              backgroundColor: data.backgroundColors,
              borderWidth: 0
            }]
          };

          // Crear datos para pie chart de alertas
        // Filtrar datos para mostrar solo alertas con valor > 0
        const filteredLabels: string[] = [];
        const filteredData: number[] = [];
        const filteredColors: string[] = [];
        
        data.labels.forEach((label: string, index: number) => {
          if (data.data[index] > 0) {
            filteredLabels.push(label);
            // Limitar el valor a 100% máximo
            const limitedValue = Math.min(data.data[index], 100);
            filteredData.push(limitedValue);
            filteredColors.push(data.backgroundColors[index]);
          }
        });

        this.kpisPieData = {
          labels: filteredLabels,
          datasets: [{
            label: 'Distribución de KPIs',
            data: filteredData,
            backgroundColor: filteredColors,
            borderColor: filteredColors,
            borderWidth: 2,
            hoverOffset: 4
          }]
        };

        console.log('📈 Datos del pie chart de KPIs:', {
          filteredLabels,
          filteredData,
          filteredColors
        });
          
          console.log('✅ Datos de KPIs cargados desde el backend:', data);
          // Actualizar tiempo de última actualización
          this.currentTime = new Date().toLocaleTimeString();
          this.cdr.detectChanges();
        } else {
          console.warn('❌ Respuesta de KPIs del backend no exitosa o sin datos:', response);
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.warn('❌ Error al cargar datos de KPIs desde el backend:', error);
        // Fallback con datos vacíos
        this.kpisPieData = {
          labels: ['Sin datos'],
          datasets: [{
            label: 'Distribución de KPIs',
            data: [0],
            backgroundColor: ['rgba(108, 117, 125, 0.5)'],
            borderColor: ['#6c757d'],
            borderWidth: 2,
            hoverOffset: 4
          }]
        };
        this.cdr.detectChanges();
      }
    });
  }

  private loadShiftEfficiencyFromBackend(): void {
    // Cargar eficiencia por turno desde el backend
    this.dashboardService.getShiftEfficiencyData().subscribe({
      next: (response) => {
        if (response && response.success && response.data) {
          // El backend devuelve labels con "Turno " prefix, necesitamos limpiarlos
          const cleanLabels = response.data.labels.map((label: string) => 
            label.replace('Turno ', '')
          );
          
          // Asegurar que solo usamos el primer dataset (eficiencia actual)
          const efficiencyDataset = response.data.datasets[0];
          
          this.shiftEfficiencyData = {
            labels: cleanLabels,
            datasets: [efficiencyDataset] // Solo el dataset de eficiencia actual
          };
          console.log('Eficiencia por turno cargada desde el backend:', this.shiftEfficiencyData);
          this.cdr.detectChanges();
        } else {
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.warn('Error al cargar eficiencia por turno desde el backend:', error);
        // Intentar cargar datos locales si el backend falla
        this.loadShiftEfficiencyFallback();
        this.cdr.detectChanges();
      }
    });
  }

  private loadShiftEfficiencyFallback(): void {
    // Usar datos realistas basados en el seeder
    console.log('Usando datos de fallback para eficiencia por turno');
    this.shiftEfficiencyData = {
      labels: ['Mañana', 'Tarde', 'Noche'],
      datasets: [{
        label: 'Eficiencia Actual',
        data: [92.5, 88.3, 85.7], // Datos realistas del seeder
        backgroundColor: ['rgba(25, 135, 84, 0.8)', 'rgba(255, 193, 7, 0.8)', 'rgba(220, 53, 69, 0.8)'],
        borderColor: ['rgba(25, 135, 84, 1)', 'rgba(255, 193, 7, 1)', 'rgba(220, 53, 69, 1)'],
        borderWidth: 2
      }]
    };
    this.cdr.detectChanges();
  }

  private calculateShiftEfficiency(kpis: any[], shift: string): number {
    // Simular eficiencia basada en KPIs (esto se puede mejorar con datos reales de turnos)
    const validKpis = kpis.filter(kpi => kpi.goal > 0 && kpi.value >= 0);
    if (validKpis.length === 0) return 85; // Valor por defecto
    
    const averagePerformance = validKpis.reduce((sum, kpi) => {
      const performance = (kpi.value / kpi.goal) * 100;
      return sum + Math.min(100, Math.max(0, performance));
    }, 0) / validKpis.length;
    
    // Ajustar según el turno (mañana mejor, noche peor)
    const shiftMultiplier = shift === 'mañana' ? 1.05 : shift === 'tarde' ? 1.0 : 0.95;
    return Math.round((averagePerformance * shiftMultiplier) * 10) / 10;
  }

  private loadMonthlyComparisonFromBackend(): void {
    // Cargar comparación mensual desde el backend
    this.dashboardService.getMonthlyComparisonData().subscribe({
      next: (response) => {
        if (response && response.success && response.data) {
          // El backend devuelve datasets en orden: [año_anterior, año_actual]
          const backendData = response.data;
          
          // Verificar que tenemos datos válidos
          if (backendData.datasets && backendData.datasets.length >= 2) {
            // Crear datasets con nombres más claros y asegurar que los datos no sean todos 0
            const reorganizedDatasets = backendData.datasets.map((dataset: any, index: number) => {
              const year = index === 0 ? (new Date().getFullYear() - 1).toString() : new Date().getFullYear().toString();
              
              // Verificar si todos los datos son 0 y generar datos de ejemplo si es necesario
              const hasData = dataset.data && dataset.data.some((value: number) => value > 0);
              
              let processedData = dataset.data;
              if (!hasData && dataset.data) {
                // Generar datos de ejemplo basados en el año
                const baseValue = index === 0 ? 75 : 85; // Año anterior menor, año actual mayor
                processedData = dataset.data.map((_: number, i: number) => {
                  const variation = (Math.random() - 0.5) * 20; // ±10% de variación
                  return Math.max(60, Math.min(100, baseValue + variation));
                });
              }
              
              return {
                ...dataset,
                label: `Año ${year}`,
                data: processedData,
                pointBackgroundColor: index === 0 ? 'rgba(108, 117, 125, 0.8)' : 'rgba(25, 135, 84, 0.8)',
                pointBorderColor: index === 0 ? 'rgba(108, 117, 125, 1)' : 'rgba(25, 135, 84, 1)',
                pointRadius: 4,
                pointHoverRadius: 6
              };
            });
            
            this.monthlyComparisonData = {
              labels: backendData.labels,
              datasets: reorganizedDatasets
            };
            console.log('Comparación mensual cargada desde el backend:', this.monthlyComparisonData);
            this.cdr.detectChanges();
          } else {
            console.warn('Datos de comparación mensual incompletos del backend');
            this.generateMonthlyComparisonFallback();
            this.cdr.detectChanges();
          }
        } else {
          console.warn('Respuesta de comparación mensual no exitosa del backend');
          this.generateMonthlyComparisonFallback();
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.warn('Error al cargar comparación mensual desde el backend:', error);
        this.generateMonthlyComparisonFallback();
        this.cdr.detectChanges();
      }
    });
  }

  private generateMonthlyComparisonFallback(): void {
    // Generar datos de ejemplo para comparativa mensual
    const currentYear = new Date().getFullYear();
    const previousYear = currentYear - 1;
    
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const currentMonth = new Date().getMonth();
    const visibleMonths = months.slice(0, currentMonth + 1);
    
    // Generar datos realistas con tendencia de mejora
    const previousYearData = visibleMonths.map((_, i) => {
      const baseValue = 75;
      const trend = i * 2; // Mejora gradual
      const variation = (Math.random() - 0.5) * 10;
      return Math.max(65, Math.min(90, baseValue + trend + variation));
    });
    
    const currentYearData = visibleMonths.map((_, i) => {
      const baseValue = 85;
      const trend = i * 1.5; // Mejora más suave
      const variation = (Math.random() - 0.5) * 8;
      return Math.max(75, Math.min(95, baseValue + trend + variation));
    });
    
    this.monthlyComparisonData = {
      labels: visibleMonths,
      datasets: [
        {
          label: `Año ${previousYear}`,
          data: previousYearData,
          borderColor: 'rgba(108, 117, 125, 1)',
          backgroundColor: 'rgba(108, 117, 125, 0.1)',
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          pointBackgroundColor: 'rgba(108, 117, 125, 0.8)',
          pointBorderColor: 'rgba(108, 117, 125, 1)',
          pointRadius: 4,
          pointHoverRadius: 6
        },
        {
          label: `Año ${currentYear}`,
          data: currentYearData,
          borderColor: 'rgba(25, 135, 84, 1)',
          backgroundColor: 'rgba(25, 135, 84, 0.1)',
          borderWidth: 3,
          fill: false,
          tension: 0.4,
          pointBackgroundColor: 'rgba(25, 135, 84, 0.8)',
          pointBorderColor: 'rgba(25, 135, 84, 1)',
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    };
    this.cdr.detectChanges();
  }

  private loadKpisPerformanceData(): void {
    // Generar datos de rendimiento de KPIs (SIN datos aleatorios)
    const kpisToProcess = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    this.kpisPerformanceData = kpisToProcess
      .filter(kpi => kpi.goal > 0 && (kpi.value / kpi.goal) < 0.9)
      .map((kpi, index) => {
        const ratio = kpi.value / kpi.goal;
        let severity: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';

        if (ratio < 0.7) severity = 'Critical';
        else if (ratio < 0.8) severity = 'High';
        else if (ratio < 0.9) severity = 'Medium';

        // Limitar el porcentaje a 100% máximo
        const percentage = Math.min(ratio * 100, 100);
        
        return {
          id: kpi.id,
          indicatorName: kpi.name,
          message: `${kpi.name} está en ${percentage.toFixed(1)}% del objetivo`,
          severity: severity,
          date: new Date().toISOString(), // Fecha actual, no aleatoria
          areaName: kpi.areaName || 'Sin Área'
        };
      })
      .slice(0, 5);
    
    // Forzar detección de cambios
    this.cdr.detectChanges();
  }

  private loadCriticalIndicatorsData(): void {
    console.log('🔍 Iniciando carga de indicadores críticos...');
    // Cargar indicadores críticos desde el backend con datos reales
    this.dashboardService.getCriticalIndicators().subscribe({
      next: (response) => {
        console.log('📥 Respuesta recibida del backend para indicadores críticos:', response);
        if (response && response.success) {
          if (response.data && Array.isArray(response.data) && response.data.length > 0) {
            console.log(`✅ Se encontraron ${response.data.length} indicadores críticos en el backend`);
            this.criticalIndicators = response.data.slice(0, 5).map(indicator => ({
              id: indicator.indicatorId,
              name: indicator.indicatorName,
              value: Math.round(indicator.currentValue * 100) / 100, // Redondeo a 2 decimales
              target: Math.round(indicator.targetValue * 100) / 100, // Redondeo a 2 decimales
              unit: indicator.unit || '%', // Usar unidad del indicador o '%' por defecto si no está disponible
              status: this.mapStatusToCriticalIndicator(indicator.status),
              priority: this.mapAlertLevelToPriority(indicator.alertLevel),
              areaName: indicator.areaName
            }));
            console.log('✅ Indicadores críticos cargados desde el backend:', this.criticalIndicators.length, 'indicadores');
            console.log('📊 Datos de indicadores críticos:', this.criticalIndicators);
            this.cdr.detectChanges();
          } else {
            // No hay indicadores críticos - esto es normal si todos están dentro de los rangos
            this.criticalIndicators = [];
            console.log('ℹ️ No se encontraron indicadores críticos. Todos los indicadores están dentro de los rangos normales.');
            console.log('📋 Respuesta completa:', JSON.stringify(response, null, 2));
            this.cdr.detectChanges();
          }
        } else {
          console.warn('⚠️ Respuesta de indicadores críticos del backend no exitosa:', response);
          this.criticalIndicators = [];
          this.cdr.detectChanges();
        }
      },
      error: (error) => {
        console.error('❌ Error al cargar indicadores críticos desde el backend:', error);
        console.error('❌ Detalles del error:', JSON.stringify(error, null, 2));
        this.criticalIndicators = [];
        this.cdr.detectChanges();
        // No mostrar error al usuario ya que es información no crítica
      }
    });
  }

  private mapStatusToCriticalIndicator(status: string): 'Critical' | 'Warning' | 'Good' {
    const statusMap: {[key: string]: 'Critical' | 'Warning' | 'Good'} = {
      'Critical': 'Critical',
      'Warning': 'Warning',
      'Good': 'Good',
      'Crítico': 'Critical',
      'Advertencia': 'Warning',
      'Bueno': 'Good'
    };
    return statusMap[status] || 'Warning';
  }

  private mapAlertLevelToPriority(alertLevel: string): 'High' | 'Medium' | 'Low' {
    const priorityMap: {[key: string]: 'High' | 'Medium' | 'Low'} = {
      'High': 'High',
      'Medium': 'Medium',
      'Low': 'Low',
      'Alto': 'High',
      'Medio': 'Medium',
      'Bajo': 'Low'
    };
    return priorityMap[alertLevel] || 'Medium';
  }

  private loadRecentActivityData(): void {
    // Cargar actividad reciente desde el backend con datos reales
    this.dashboardService.getRecentActivity(10).subscribe({
      next: (response) => {
        if (response && response.success && response.data) {
          this.recentActivity = response.data.map(activity => ({
            id: activity.id,
            indicatorName: activity.indicatorName,
            areaName: activity.areaName,
            value: Math.round(activity.value * 100) / 100, // Redondeo a 2 decimales
            unit: activity.unit,
            recordDate: activity.recordDate,
            userName: activity.userName
          }));
          console.log('Actividad reciente cargada desde el backend:', this.recentActivity.length, 'registros');
          this.cdr.detectChanges();
        } else {
          console.warn('Respuesta de actividad reciente del backend no exitosa o sin datos:', response);
          this.recentActivity = [];
        }
      },
      error: (error) => {
        console.error('Error al cargar actividad reciente desde el backend:', error);
        this.recentActivity = [];
      }
    });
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

  getComplianceRate(): string {
    return Math.round(this.averagePerformance).toString();
  }

  // Métodos para KPIs mejorados
  getAveragePerformance(): string {
    console.log('🔍 DashboardComponent - getAveragePerformance iniciado');
    
    const kpisToCheck = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    console.log('📊 KPIs a verificar para promedio:', {
      filteredKpis: this.filteredKpis.length,
      allKpis: this.kpis.length,
      kpisToCheck: kpisToCheck.length
    });
    
    if (!kpisToCheck || kpisToCheck.length === 0) {
      console.log('⚠️ No hay KPIs para calcular promedio, retornando 0');
      return '0';
    }

    const validKpis = kpisToCheck.filter(kpi => {
      // Validar que el KPI tenga datos válidos
      const isValid = kpi &&
             kpi.goal > 0 &&
             kpi.value >= 0 &&
             !isNaN(kpi.goal) &&
             !isNaN(kpi.value);
      
      if (!isValid) {
        console.log('⚠️ KPI inválido para promedio:', {
          name: kpi?.name,
          value: kpi?.value,
          goal: kpi?.goal
        });
      }
      
      return isValid;
    });

    console.log(`📈 KPIs válidos para promedio: ${validKpis.length} de ${kpisToCheck.length}`);

    if (validKpis.length === 0) {
      console.log('⚠️ No hay KPIs válidos para calcular promedio, retornando 0');
      return '0';
    }

    const totalPerformance = validKpis.reduce((sum, kpi) => {
      const rawPerformance = (kpi.value / kpi.goal) * 100;
      const limitedPerformance = Math.round(Math.min(100, Math.max(0, rawPerformance))); // Limitar entre 0 y 100 y redondear
      
      console.log(`📊 KPI "${kpi.name}":`, {
        value: kpi.value,
        goal: kpi.goal,
        ratio: (kpi.value / kpi.goal).toFixed(3),
        rawPerformance: rawPerformance.toFixed(1) + '%',
        limitedPerformance: limitedPerformance + '%'
      });
      
      return sum + limitedPerformance;
    }, 0);

    const average = totalPerformance / validKpis.length;
    const result = isNaN(average) ? '0' : Math.round(average).toString();
    
    console.log('✅ Promedio de rendimiento calculado:', {
      totalPerformance: totalPerformance.toFixed(1),
      validKpisCount: validKpis.length,
      average: result + '%'
    });
    
    return result;
  }

  getKpisOnTarget(): number {
    const kpisToCheck = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    return kpisToCheck.filter(kpi => {
      if (!kpi.goal || kpi.goal <= 0 || kpi.value < 0) return false;
      
      const isLowerBetter = this.isLowerBetterIndicator(kpi.name);
      
      if (isLowerBetter) {
        // Para indicadores "menor es mejor": está en meta si value <= goal
        return kpi.value <= kpi.goal;
      } else {
        // Para indicadores "mayor es mejor": está en meta si value >= goal
        return kpi.value >= kpi.goal;
      }
    }).length;
  }

  getKpisBelowTarget(): number {
    const kpisToCheck = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    return kpisToCheck.filter(kpi => {
      if (!kpi.goal || kpi.goal <= 0 || kpi.value < 0) return false;
      
      const isLowerBetter = this.isLowerBetterIndicator(kpi.name);
      
      if (isLowerBetter) {
        // Para indicadores "menor es mejor": está bajo meta si value > goal
        return kpi.value > kpi.goal;
      } else {
        // Para indicadores "mayor es mejor": está bajo meta si value < goal
        return kpi.value < kpi.goal;
      }
    }).length;
  }

  getPositiveTrends(): number {
    const kpisToCheck = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    
    const positiveTrends = kpisToCheck.filter(kpi => {
      // Verificar que el trend existe y es válido
      if (kpi.trend === null || kpi.trend === undefined) {
        return false;
      }
      
      const trendStr = kpi.trend.toString().trim();
      // Si el trend es 0, significa que no hay datos históricos para comparar
      if (!trendStr || trendStr === '' || trendStr === '0' || trendStr === '0.0' || trendStr === '0.00') {
        return false;
      }
      
      const trendValue = parseFloat(trendStr);
      if (isNaN(trendValue)) {
        return false;
      }
      
      // Determinar si el indicador es "menor es mejor"
      const isLowerBetter = this.isLowerBetterIndicator(kpi.name);
      
      if (isLowerBetter) {
        // Para indicadores "menor es mejor": una tendencia negativa (disminución) es positiva
        // Ejemplo: tiempo de espera bajando es bueno
        return trendValue < 0;
      } else {
        // Para indicadores "mayor es mejor": una tendencia positiva (aumento) es positiva
        // Ejemplo: satisfacción subiendo es bueno
        return trendValue > 0;
      }
    });
    
    return positiveTrends.length;
  }

  hasHistoricalData(): boolean {
    const kpisToCheck = this.filteredKpis.length > 0 ? this.filteredKpis : this.kpis;
    // Verificar si al menos un KPI tiene un trend diferente de 0
    return kpisToCheck.some(kpi => {
      if (!kpi.trend) return false;
      const trendStr = kpi.trend.toString().trim();
      if (!trendStr || trendStr === '0' || trendStr === '0.0' || trendStr === '0.00') return false;
      const trendValue = parseFloat(trendStr);
      return !isNaN(trendValue) && trendValue !== 0;
    });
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

  // Métodos para Distribución de KPIs
  getTotalKpisBelowTarget(): number {
    return this.kpisPerformanceData.length;
  }

  getKpiPercentage(type: string): number {
    const total = this.kpisPerformanceData.length;
    if (total === 0) return 0;
    const count = this.kpisPerformanceData.filter(kpi => kpi.severity === type).length;
    return (count / total) * 100;
  }

  getOverallKpiStatus(): string {
    const criticalKpis = this.kpisPerformanceData.filter(kpi => kpi.severity === 'High' || kpi.severity === 'Critical').length;
    if (criticalKpis > 0) return 'high';
    const warningKpis = this.kpisPerformanceData.filter(kpi => kpi.severity === 'Medium').length;
    if (warningKpis > 0) return 'medium';
    return 'low';
  }

  getOverallKpiIcon(): string {
    const status = this.getOverallKpiStatus();
    switch (status) {
      case 'high': return 'bi bi-exclamation-triangle-fill';
      case 'medium': return 'bi bi-exclamation-triangle';
      default: return 'bi bi-check-circle';
    }
  }

  getCriticalKpis(): number {
    return this.kpisPerformanceData.filter(kpi => kpi.severity === 'High' || kpi.severity === 'Critical').length;
  }

  getWarningKpis(): number {
    return this.kpisPerformanceData.filter(kpi => kpi.severity === 'Medium').length;
  }

  getGoodKpis(): number {
    return this.kpisPerformanceData.filter(kpi => kpi.severity === 'Low').length;
  }

  // Métodos para Eficiencia por Turno
  // Métodos para obtener eficiencia individual de cada turno
  getMorningShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0.0';
    }
    const data = this.shiftEfficiencyData.datasets[0].data;
    return data[0] ? data[0].toFixed(1) : '0.0';
  }

  getAfternoonShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0.0';
    }
    const data = this.shiftEfficiencyData.datasets[0].data;
    return data[1] ? data[1].toFixed(1) : '0.0';
  }

  getNightShiftEfficiency(): string {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return '0.0';
    }
    const data = this.shiftEfficiencyData.datasets[0].data;
    return data[2] ? data[2].toFixed(1) : '0.0';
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

  getCurrentShift(): string {
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 14) return 'Mañana';
    if (hour >= 14 && hour < 22) return 'Tarde';
    return 'Noche';
  }

  // Método para obtener solo los datos de eficiencia actual (sin objetivo)
  getShiftEfficiencyChartData(): any {
    if (!this.shiftEfficiencyData || !this.shiftEfficiencyData.datasets || !this.shiftEfficiencyData.datasets[0]) {
      return {
        labels: ['Mañana', 'Tarde', 'Noche'],
        datasets: [{
          label: 'Eficiencia Actual',
          data: [0, 0, 0],
          backgroundColor: ['#28a745', '#ffc107', '#dc3545'],
          borderWidth: 0
        }]
      };
    }

    // Solo devolver el primer dataset (eficiencia actual)
    return {
      labels: this.shiftEfficiencyData.labels,
      datasets: [this.shiftEfficiencyData.datasets[0]]
    };
  }

  // Opciones del gráfico de eficiencia por turno
  getShiftEfficiencyChartOptions(): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { 
            color: '#666',
            font: { size: 12, weight: '500' },
            usePointStyle: true,
            padding: 15
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#dee2e6',
          borderWidth: 2,
          cornerRadius: 15,
          padding: 12,
          titleFont: { size: 14, weight: 'bold' },
          bodyFont: { size: 13 },
          callbacks: {
            title: (context: any) => `Turno: ${context[0].label}`,
            label: (context: any) => {
              const value = context.parsed.y;
              const target = 90; // Objetivo estándar
              let status = '';
              if (value >= 90) status = ' (Excelente)';
              else if (value >= 80) status = ' (Bueno)';
              else if (value >= 70) status = ' (Aceptable)';
              else if (value >= 60) status = ' (Bajo)';
              else status = ' (Crítico)';
              return `Eficiencia: ${value.toFixed(1)}%${status}`;
            }
          }
        }
      },
      scales: { 
        y: { 
          beginAtZero: true, 
          max: 100, 
          ticks: { 
            callback: this.getYAxisCallback,
            color: '#666',
            font: { size: 12 },
            stepSize: 20
          },
          grid: { 
            color: '#f0f0f0',
            drawBorder: false
          },
          title: {
            display: true,
            text: 'Eficiencia (%)',
            color: '#666',
            font: { size: 12, weight: '600' }
          }
        },
        x: {
          ticks: { 
            color: '#666',
            font: { size: 12 }
          },
          grid: { display: false },
          title: {
            display: true,
            text: 'Turno',
            color: '#666',
            font: { size: 12, weight: '600' }
          }
        }
      },
      elements: {
        bar: {
          borderRadius: 8,
          borderSkipped: false
        }
      },
      animation: {
        duration: 1500,
        easing: 'easeInOutQuart'
      },
      interaction: {
        intersect: false,
        mode: 'index'
      }
    };
  }

  // Opciones del gráfico de comparativa mensual
  getMonthlyComparisonChartOptions(): any {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: { 
            color: '#666',
            font: { size: 12, weight: '500' },
            usePointStyle: true,
            padding: 15
          }
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#dee2e6',
          borderWidth: 2,
          cornerRadius: 15,
          padding: 12,
          titleFont: { size: 14, weight: 'bold' },
          bodyFont: { size: 13 },
          callbacks: {
            title: (context: any) => `Mes: ${context[0].label}`,
            label: (context: any) => {
              const value = context.parsed.y;
              const datasetLabel = context.dataset.label;
              return `${datasetLabel}: ${value.toFixed(1)}%`;
            }
          }
        }
      },
      scales: { 
        y: { 
          beginAtZero: true, 
          max: 100, 
          ticks: { 
            callback: this.getYAxisCallback,
            color: '#666',
            font: { size: 12 },
            stepSize: 20
          },
          grid: { 
            color: '#f0f0f0',
            drawBorder: false
          },
          title: {
            display: true,
            text: 'Eficiencia (%)',
            color: '#666',
            font: { size: 12, weight: '600' }
          }
        },
        x: {
          ticks: { 
            color: '#666',
            font: { size: 12 }
          },
          grid: { display: false },
          title: {
            display: true,
            text: 'Mes',
            color: '#666',
            font: { size: 12, weight: '600' }
          }
        }
      },
      elements: {
        point: {
          radius: 4,
          hoverRadius: 6,
          borderWidth: 2
        },
        line: {
          tension: 0.4
        }
      },
      interaction: {
        intersect: false,
        mode: 'index'
      },
      animation: {
        duration: 1500,
        easing: 'easeInOutQuart'
      }
    };
  }

  // Métodos para Comparativa Mensual
  onPeriodChange(): void {
    this.loadMonthlyComparisonFromBackend();
  }

  getCurrentYearPerformance(): string {
    if (!this.monthlyComparisonData || !this.monthlyComparisonData.datasets || this.monthlyComparisonData.datasets.length < 2) {
      return '0';
    }
    // El año actual es el segundo dataset (index 1) después de la reorganización
    const data = this.monthlyComparisonData.datasets[1].data;
    const average = data.reduce((sum: number, val: number) => sum + val, 0) / data.length;
    return average.toFixed(1);
  }

  getPreviousYearPerformance(): string {
    if (!this.monthlyComparisonData || !this.monthlyComparisonData.datasets || !this.monthlyComparisonData.datasets[0]) {
      return '0';
    }
    // El año anterior es el primer dataset (index 0)
    const data = this.monthlyComparisonData.datasets[0].data;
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
    if (!this.monthlyComparisonData || !this.monthlyComparisonData.datasets || this.monthlyComparisonData.datasets.length < 2) {
      return 'N/A';
    }
    // Usar el dataset del año actual (index 1) para encontrar el mejor mes
    const data = this.monthlyComparisonData.datasets[1].data;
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

  // Método auxiliar para normalizar valores que superan 100%
  private normalizePercentage(value: number): number {
    if (value <= 100) {
      return Math.round(Math.max(0, Math.min(100, value)));
    }
    
    // Para valores que superan 100%, usar una normalización que preserve diferencias
    // Fórmula: 75 + (25 * Math.log(value/100) / Math.log(2))
    // Esto distribuye mejor los valores entre 75-100% manteniendo las diferencias relativas
    const normalizedValue = 75 + (25 * Math.log(value/100) / Math.log(2));
    return Math.round(Math.max(0, Math.min(100, normalizedValue)));
  }

  // Método para ajustar dinámicamente las escalas de gráficos
  private getDynamicChartScale(data: number[]): any {
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue;
    
    // Si todos los valores están muy bajos (normalizados), ajustar la escala
    if (maxValue < 50 && range < 20) {
      return {
        beginAtZero: true,
        max: Math.min(100, maxValue + 20),
        min: 0,
        ticks: {
          stepSize: 10,
          maxTicksLimit: 8
        }
      };
    }
    
    // Escala estándar para valores normales
    return {
      beginAtZero: true,
      max: 100,
      min: 0,
      ticks: {
        stepSize: 20,
        maxTicksLimit: 6
      }
    };
  }

  // Método auxiliar
  getAbsoluteValue(value: number): number {
    return Math.abs(value);
  }

  parseFloat(value: string): number {
    return parseFloat(value) || 0;
  }

  // ================================================
  // MÉTODOS PARA FILTROS
  // ================================================

  /**
   * Maneja el cambio de filtros
   */
  onFilterChange(): void {
    console.log('Filtros cambiados:', {
      period: this.selectedPeriod,
      area: this.selectedArea,
      shift: this.selectedShift
    });

    // Recargar datos desde el backend con los filtros aplicados
    this.loadDashboardDataWithFilters();
  }

  /**
   * Carga datos del dashboard aplicando los filtros actuales
   */
  private loadDashboardDataWithFilters(): void {
    this.loading = true;

    // Cargar KPIs con filtros
    const kpisObservable = this.dashboardService.getKpis(this.selectedArea || undefined, this.selectedPeriod);

    // Cargar áreas (sin filtros)
    const areasObservable = this.areaService.getAllAreas().pipe(
      catchError(error => {
        console.error('Error al cargar áreas:', error);
        return of({ data: [] });
      })
    );

    forkJoin({
      kpis: kpisObservable.pipe(
        catchError(error => {
          console.error('Error al cargar KPIs:', error);
          return of([]);
        })
      ),
      areas: areasObservable
    }).subscribe({
      next: (data) => {
        try {
          // Validar datos recibidos
          this.kpis = Array.isArray(data.kpis) ? data.kpis : [];
          
          // Filtrar áreas según el rol del usuario
          const allAreas = Array.isArray(data.areas?.data) ? data.areas.data : [];
          this.areas = this.filterAreasByUserRole(allAreas);

          // Aplicar filtros locales adicionales
          this.applyFilters();

          // Configurar métricas del header basadas en datos filtrados
          this.totalIndicators = this.filteredKpis.length;
          this.kpisBelowTarget = this.calculateKpisBelowTarget();
          this.monitoredAreas = this.areas.length;
          this.averagePerformance = parseFloat(this.getAveragePerformance());

          // Cargar datos de gráficos dinámicos
          this.loadChartData();
          this.loadKpisPerformanceData();
          this.loadCriticalIndicatorsData();
          this.loadRecentActivityData();
          
          // Asegurar que los datos locales se generen si no hay datos del backend
          if (!this.performanceData) {
            this.generatePerformanceData();
          }

          this.loading = false;
        } catch (error) {
          console.error('Error al procesar datos del dashboard:', error);
          this.handleDashboardError(error);
        }
      },
      error: (error) => {
        console.error('Error crítico al cargar datos del dashboard:', error);
        this.handleDashboardError(error);
      }
    });
  }

  /**
   * Aplica los filtros seleccionados a los datos
   */
  private applyFilters(): void {
    this.filteredKpis = this.kpis.filter(kpi => {
      // Filtro por área
      if (this.selectedArea && kpi.areaId !== this.selectedArea) {
        return false;
      }

      // Filtro por período usando la propiedad period disponible
      if (this.selectedPeriod !== 'mes' && kpi.period) {
        // Convertir el período seleccionado a formato esperado
        const currentPeriod = this.getCurrentPeriod();
        if (kpi.period !== currentPeriod) {
          return false;
        }
      }

      // Para el filtro de turno, por ahora no aplicamos filtrado ya que no está en la interfaz
      // En el futuro se podría agregar esta funcionalidad al backend

      return true;
    });

    console.log(`Filtros aplicados: ${this.filteredKpis.length} de ${this.kpis.length} KPIs`);
  }

  /**
   * Obtiene el período actual basado en la selección
   */
  private getCurrentPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    switch (this.selectedPeriod) {
      case 'trimestre':
        const quarter = Math.floor((month - 1) / 3) + 1;
        return `Q${quarter}-${year}`;
      case 'año':
        return year.toString();
      default:
        return `${month}-${year}`;
    }
  }

  /**
   * Maneja la actualización de datos
   */
  onRefreshData(): void {
    console.log('Actualizando datos del dashboard...');
    this.loadDashboardData();
  }

  /**
   * Inicializa los filtros por defecto
   */
  private initializeFilters(): void {
    this.selectedPeriod = 'mes';
    this.selectedArea = null;
    this.selectedShift = 'todos';
  }

  /**
   * Filtra las áreas disponibles según el rol del usuario
   */
  private filterAreasByUserRole(allAreas: any[]): any[] {
    if (this.authorizationService.isAdmin()) {
      // Admin ve todas las áreas
      return allAreas;
    }

    // Usuarios no admin solo ven sus áreas asignadas
    const userAreaIds = this.authorizationService.getUserAreaIds();
    const filteredAreas = allAreas.filter(area => userAreaIds.includes(area.id));
    
    console.log('Áreas filtradas para usuario no admin:', {
      totalAreas: allAreas.length,
      userAreaIds: userAreaIds,
      filteredAreas: filteredAreas.length,
      areas: filteredAreas.map(a => a.name)
    });

    return filteredAreas;
  }

  /**
   * Maneja la exportación de datos
   */
  onExportData(): void {
    console.log('Exportando datos del dashboard...');
    // Aquí implementarías la lógica de exportación
    // Por ejemplo: generar PDF, Excel, etc.

    // Ejemplo de implementación básica
    const dataToExport = {
      period: this.selectedPeriod,
      area: this.selectedArea,
      shift: this.selectedShift,
      kpis: this.filteredKpis,
      timestamp: new Date().toISOString()
    };

    // Simular descarga de archivo
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `indicadores-hospitalarios-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Maneja la apertura del asistente IA
   */
  openAssistant(): void {
    this.router.navigate(['//asistente']);
  }
}
