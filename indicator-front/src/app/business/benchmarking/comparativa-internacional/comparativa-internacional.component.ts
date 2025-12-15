import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { Subject, takeUntil, finalize } from 'rxjs';
import { ExternalBenchmarkService } from '../../../core/services/external-benchmark.service';
import { LoadingService } from '../../../core/services/loading.service';
import { PaginationComponent, PaginationConfig } from '../../../shared/components/pagination/pagination.component';
import { WhoBenchmarkData, HealthIndicatorComparison } from '../../../core/models/benchmark.model';

Chart.register(...registerables);

@Component({
  selector: 'app-comparativa-internacional',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent],
  templateUrl: './comparativa-internacional.component.html',
  styleUrls: ['./comparativa-internacional.component.css']
})
export class ComparativaInternacionalComponent implements OnInit, OnDestroy {
  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  // Datos
  benchmarkData: WhoBenchmarkData = {};
  selectedIndicator: string | null = null;
  indicatorKeys: string[] = [];
  
  // Parámetros
  startYear: number = 2015;
  
  // Estados
  loading: boolean = false;
  error: string | null = null;
  chart: Chart | null = null;

  // Paginación
  displayedData: HealthIndicatorComparison[] = [];
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    pageSizeOptions: [10, 25, 50, 100]
  };

  // Para manejar la destrucción del componente
  private destroy$ = new Subject<void>();

  constructor(
    private benchmarkService: ExternalBenchmarkService,
    private router: Router,
    private loadingService: LoadingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Limpiar cualquier estado de loading que pueda haber quedado de navegaciones anteriores
    this.loadingService.clearAll();
    this.loadWhoData();
  }

  ngOnDestroy(): void {
    // Cancelar todas las suscripciones
    this.destroy$.next();
    this.destroy$.complete();
    
    // Destruir el gráfico si existe
    if (this.chart) {
      this.chart.destroy();
    }
    
    // Asegurar que no queden estados de loading activos
    this.loadingService.clearAll();
  }

  /**
   * Carga los datos de WHO
   */
  loadWhoData(): void {
    this.loading = true;
    this.error = null;

    this.benchmarkService.getWhoHealthBenchmark(this.startYear).pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (data) => {
        this.benchmarkData = data;
        this.indicatorKeys = Object.keys(data);
        
        if (this.indicatorKeys.length > 0 && !this.selectedIndicator) {
          this.selectedIndicator = this.indicatorKeys[0];
        }
        
        // Actualizar datos paginados si hay un indicador seleccionado
        if (this.selectedIndicator) {
          this.updateDisplayedData();
          setTimeout(() => this.createChart(), 100);
        }
        
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar datos de WHO:', err);
        this.error = 'Error al cargar datos de WHO: ' + err.message;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Cambia el indicador seleccionado
   */
  selectIndicator(indicator: string): void {
    this.selectedIndicator = indicator;
    this.paginationConfig.currentPage = 1; // Resetear a primera página
    this.updateDisplayedData();
    setTimeout(() => this.createChart(), 100);
    this.cdr.detectChanges();
  }

  /**
   * Crea el gráfico de tendencias
   */
  createChart(): void {
    if (!this.chartCanvas || !this.selectedIndicator) return;

    const data = this.benchmarkData[this.selectedIndicator];
    if (!data || data.length === 0) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Ordenar por año
    const sortedData = [...data].sort((a, b) => a.year - b.year);

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: sortedData.map(d => d.year.toString()),
        datasets: [{
          label: this.selectedIndicator,
          data: sortedData.map(d => d.value),
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.4,
          fill: true,
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `${this.selectedIndicator} - Argentina (OMS)`,
            font: { size: 16, weight: 'bold' }
          },
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                const index = context.dataIndex;
                const item = sortedData[index];
                return [
                  `Valor: ${item.value}`,
                  `Unidad: ${item.unit}`,
                  `Fuente: ${item.source}`
                ];
              }
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Año' }
          },
          y: {
            beginAtZero: true,
            title: { display: true, text: sortedData[0]?.unit || 'Valor' }
          }
        }
      }
    });
  }

  /**
   * Obtiene los datos del indicador seleccionado
   */
  getSelectedIndicatorData(): HealthIndicatorComparison[] {
    if (!this.selectedIndicator) return [];
    return this.benchmarkData[this.selectedIndicator] || [];
  }

  /**
   * Actualiza los datos paginados según la configuración actual
   */
  updateDisplayedData(): void {
    const allData = this.getSelectedIndicatorData();
    // Ordenar por año descendente (más reciente primero)
    const sortedData = [...allData].sort((a, b) => b.year - a.year);
    
    this.paginationConfig.totalCount = sortedData.length;
    
    const startIndex = (this.paginationConfig.currentPage - 1) * this.paginationConfig.pageSize;
    const endIndex = startIndex + this.paginationConfig.pageSize;
    this.displayedData = sortedData.slice(startIndex, endIndex);
  }

  /**
   * Maneja el cambio de página
   */
  onPageChange(page: number): void {
    this.paginationConfig.currentPage = page;
    this.updateDisplayedData();
    this.cdr.detectChanges();
  }

  /**
   * Maneja el cambio de tamaño de página
   */
  onPageSizeChange(pageSize: number): void {
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.currentPage = 1;
    this.updateDisplayedData();
    this.cdr.detectChanges();
  }

  /**
   * Calcula estadísticas del indicador
   */
  getIndicatorStats() {
    const data = this.getSelectedIndicatorData();
    if (data.length === 0) return null;

    const values = data.map(d => d.value);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const latest = data.sort((a, b) => b.year - a.year)[0];

    return { avg, min, max, latest };
  }

  /**
   * Navega al benchmarking principal
   */
  goToBenchmarking(): void {
    this.router.navigate(['/benchmarking']);
  }

  /**
   * Navega a la comparativa nacional
   */
  goToNacional(): void {
    this.router.navigate(['/benchmarking/nacional']);
  }

}

