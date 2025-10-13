import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { ExternalBenchmarkService } from '../../../core/services/external-benchmark.service';
import { WhoBenchmarkData, HealthIndicatorComparison } from '../../../core/models/benchmark.model';

Chart.register(...registerables);

@Component({
  selector: 'app-comparativa-internacional',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './comparativa-internacional.component.html',
  styleUrls: ['./comparativa-internacional.component.css']
})
export class ComparativaInternacionalComponent implements OnInit {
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

  constructor(
    private benchmarkService: ExternalBenchmarkService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadWhoData();
  }

  /**
   * Carga los datos de WHO
   */
  loadWhoData(): void {
    this.loading = true;
    this.error = null;

    this.benchmarkService.getWhoHealthBenchmark(this.startYear).subscribe({
      next: (data) => {
        this.benchmarkData = data;
        this.indicatorKeys = Object.keys(data);
        
        if (this.indicatorKeys.length > 0 && !this.selectedIndicator) {
          this.selectedIndicator = this.indicatorKeys[0];
        }
        
        this.loading = false;
        
        if (this.selectedIndicator) {
          setTimeout(() => this.createChart(), 100);
        }
      },
      error: (err) => {
        this.error = 'Error al cargar datos de WHO: ' + err.message;
        this.loading = false;
      }
    });
  }

  /**
   * Cambia el indicador seleccionado
   */
  selectIndicator(indicator: string): void {
    this.selectedIndicator = indicator;
    setTimeout(() => this.createChart(), 100);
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

  /**
   * Destruye el gráfico
   */
  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }
}

