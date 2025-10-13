import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ExternalBenchmarkService } from '../../core/services/external-benchmark.service';
import { 
  BenchmarkComparison, 
  AVAILABLE_INDICATORS, 
  PROVINCIAS_ARGENTINA,
  IndicatorOption 
} from '../../core/models/benchmark.model';

@Component({
  selector: 'app-benchmarking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './benchmarking.component.html',
  styleUrls: ['./benchmarking.component.css']
})
export class BenchmarkingComponent implements OnInit {
  // Datos del formulario
  selectedIndicator: string = 'camas_hospitalarias';
  internalValue: number = 0;
  selectedProvincia: string = 'Buenos Aires';

  // Opciones
  indicators = AVAILABLE_INDICATORS;
  provincias = PROVINCIAS_ARGENTINA;

  // Datos de la comparación
  benchmarkData: BenchmarkComparison | null = null;
  loading: boolean = false;
  error: string | null = null;

  // Estado
  hasSearched: boolean = false;

  constructor(
    private benchmarkService: ExternalBenchmarkService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Inicialización si es necesaria
  }

  /**
   * Busca la comparación de benchmark
   */
  searchBenchmark(): void {
    if (!this.internalValue || this.internalValue <= 0) {
      this.error = 'Por favor ingrese un valor interno válido';
      return;
    }

    this.loading = true;
    this.error = null;
    this.hasSearched = true;

    this.benchmarkService.getBenchmarkComparison(
      this.selectedIndicator,
      this.internalValue,
      this.selectedProvincia
    ).subscribe({
      next: (data) => {
        this.benchmarkData = data;
        this.loading = false;
        
        if (!data) {
          this.error = 'No se encontraron datos para la comparación';
        }
      },
      error: (err) => {
        this.error = 'Error al obtener datos: ' + err.message;
        this.loading = false;
        this.benchmarkData = null;
      }
    });
  }

  /**
   * Resetea el formulario
   */
  reset(): void {
    this.selectedIndicator = 'camas_hospitalarias';
    this.internalValue = 0;
    this.selectedProvincia = 'Buenos Aires';
    this.benchmarkData = null;
    this.hasSearched = false;
    this.error = null;
  }

  /**
   * Obtiene el indicador seleccionado
   */
  getSelectedIndicatorInfo(): IndicatorOption | undefined {
    return this.indicators.find(i => i.value === this.selectedIndicator);
  }

  /**
   * Navega a comparativa nacional
   */
  goToNacional(): void {
    this.router.navigate(['/benchmarking/nacional']);
  }

  /**
   * Navega a comparativa internacional
   */
  goToInternacional(): void {
    this.router.navigate(['/benchmarking/internacional']);
  }

  /**
   * Obtiene la clase CSS según el status
   */
  getStatusClass(status: string): string {
    if (status.includes('Por encima')) {
      return 'status-above';
    } else if (status.includes('Por debajo')) {
      return 'status-below';
    } else {
      return 'status-average';
    }
  }

  /**
   * Obtiene la clase CSS según la variación
   */
  getVariationClass(variation: number | undefined): string {
    if (!variation) return 'text-secondary';
    
    if (variation > 10) {
      return 'text-success';
    } else if (variation < -10) {
      return 'text-danger';
    } else {
      return 'text-warning';
    }
  }

  /**
   * Formatea la variación
   */
  formatVariation(variation: number | undefined): string {
    return this.benchmarkService.formatVariation(variation);
  }

  /**
   * Obtiene el icono del status
   */
  getStatusIcon(status: string): string {
    return this.benchmarkService.getStatusIcon(status);
  }
}

