import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { ExternalBenchmarkService } from '../../../core/services/external-benchmark.service';
import { PROVINCIAS_ARGENTINA } from '../../../core/models/benchmark.model';

Chart.register(...registerables);

@Component({
  selector: 'app-comparativa-nacional',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './comparativa-nacional.component.html',
  styleUrls: ['./comparativa-nacional.component.css']
})
export class ComparativaNacionalComponent implements OnInit {
  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;

  // Opciones
  provincias = PROVINCIAS_ARGENTINA;
  selectedProvincia: string = 'Buenos Aires';
  selectedAnio: number = new Date().getFullYear();

  // Datos
  consultasData: any[] = [];
  profesionalesData: any[] = [];
  promediosData: any = {};

  // Estados
  loading: boolean = false;
  error: string | null = null;
  chart: Chart | null = null;

  // Vista seleccionada
  selectedView: 'consultas' | 'profesionales' | 'promedios' = 'consultas';

  constructor(
    private benchmarkService: ExternalBenchmarkService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  /**
   * Carga los datos según la vista seleccionada
   */
  loadData(): void {
    this.loading = true;
    this.error = null;

    switch (this.selectedView) {
      case 'consultas':
        this.loadConsultas();
        break;
      case 'profesionales':
        this.loadProfesionales();
        break;
      case 'promedios':
        this.loadPromedios();
        break;
    }
  }

  /**
   * Carga consultas ambulatorias
   */
  loadConsultas(): void {
    this.benchmarkService.getConsultasAmbulatorias(
      this.selectedProvincia,
      this.selectedAnio
    ).subscribe({
      next: (data) => {
        this.consultasData = data;
        this.loading = false;

        if (data.length > 0) {
          setTimeout(() => this.createConsultasChart(), 100);
        }
      },
      error: (err) => {
        this.error = 'Error al cargar consultas: ' + err.message;
        this.loading = false;
      }
    });
  }

  /**
   * Carga profesionales de salud
   */
  loadProfesionales(): void {
    this.benchmarkService.getProfesionalesSalud(
      this.selectedProvincia,
      this.selectedAnio
    ).subscribe({
      next: (data) => {
        this.profesionalesData = data;
        this.loading = false;

        if (data.length > 0) {
          setTimeout(() => this.createProfesionalesChart(), 100);
        }
      },
      error: (err) => {
        this.error = 'Error al cargar profesionales: ' + err.message;
        this.loading = false;
      }
    });
  }

  /**
   * Carga promedios nacionales
   */
  loadPromedios(): void {
    this.benchmarkService.getPromediosNacionales(
      this.selectedAnio
    ).subscribe({
      next: (data) => {
        this.promediosData = data;
        this.loading = false;

        if (Object.keys(data).length > 0) {
          setTimeout(() => this.createPromediosChart(), 100);
        }
      },
      error: (err) => {
        this.error = 'Error al cargar promedios: ' + err.message;
        this.loading = false;
      }
    });
  }

  /**
   * Crea gráfico de consultas
   */
  createConsultasChart(): void {
    if (!this.chartCanvas || this.consultasData.length === 0) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Agrupar por tipo de consulta
    const tiposConsulta = [...new Set(this.consultasData.map(d => d.tipoConsulta))];
    const cantidades = tiposConsulta.map(tipo =>
      this.consultasData
        .filter(d => d.tipoConsulta === tipo)
        .reduce((sum, d) => sum + d.cantidad, 0)
    );

    this.chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: tiposConsulta,
        datasets: [{
          label: 'Cantidad de Consultas',
          data: cantidades,
          backgroundColor: 'rgba(54, 162, 235, 0.6)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `Consultas Ambulatorias - ${this.selectedProvincia} (${this.selectedAnio})`,
            font: { size: 16, weight: 'bold' }
          },
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Cantidad' }
          }
        }
      }
    });
  }

  /**
   * Crea gráfico de profesionales
   */
  createProfesionalesChart(): void {
    if (!this.chartCanvas || this.profesionalesData.length === 0) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Top 10 especialidades
    const sortedData = [...this.profesionalesData]
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 10);

    this.chart = new Chart(ctx, {
      type: 'horizontalBar' as any,
      data: {
        labels: sortedData.map(d => d.especialidad),
        datasets: [{
          label: 'Cantidad de Profesionales',
          data: sortedData.map(d => d.cantidad),
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 2
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `Profesionales de Salud - ${this.selectedProvincia} (${this.selectedAnio})`,
            font: { size: 16, weight: 'bold' }
          },
          legend: { display: false }
        },
        scales: {
          x: {
            beginAtZero: true,
            title: { display: true, text: 'Cantidad' }
          }
        }
      }
    });
  }

  /**
   * Crea gráfico de promedios
   */
  createPromediosChart(): void {
    if (!this.chartCanvas || Object.keys(this.promediosData).length === 0) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    const labels = Object.keys(this.promediosData);
    const valores = Object.values(this.promediosData) as number[];

    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: valores,
          backgroundColor: [
            'rgba(255, 99, 132, 0.6)',
            'rgba(54, 162, 235, 0.6)',
            'rgba(255, 206, 86, 0.6)',
            'rgba(75, 192, 192, 0.6)',
            'rgba(153, 102, 255, 0.6)'
          ],
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `Promedios Nacionales (${this.selectedAnio})`,
            font: { size: 16, weight: 'bold' }
          },
          legend: { position: 'right' }
        }
      }
    });
  }

  /**
   * Cambia la vista
   */
  changeView(view: 'consultas' | 'profesionales' | 'promedios'): void {
    this.selectedView = view;
    this.loadData();
  }

  /**
   * Navega a comparativa nacional
   */
  goToBenchmarking(): void {
    this.router.navigate(['/benchmarking']);
  }

  /**
   * Navega a comparativa internacional
   */
  goToInternacional(): void {
    this.router.navigate(['/benchmarking/internacional']);
  }

  /**
   * Destruye el gráfico al salir
   */
  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  protected readonly Object = Object;
}

