import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, takeUntil, finalize } from 'rxjs';
import { ExternalBenchmarkService } from '../../core/services/external-benchmark.service';
import { LoadingService } from '../../core/services/loading.service';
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
export class BenchmarkingComponent implements OnInit, OnDestroy {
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

  // Para manejar la destrucción del componente y cancelar suscripciones
  private destroy$ = new Subject<void>();

  constructor(
    private benchmarkService: ExternalBenchmarkService,
    private router: Router,
    private loadingService: LoadingService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Limpiar cualquier estado de loading que pueda haber quedado de navegaciones anteriores
    // Esto asegura que al entrar al componente, no haya loadings activos
    this.loadingService.clearAll();
  }

  ngOnDestroy(): void {
    // Cancelar todas las suscripciones cuando el componente se destruye
    this.destroy$.next();
    this.destroy$.complete();
    
    // Asegurar que no queden estados de loading activos al salir del componente
    // Esto es especialmente importante si el usuario navega a otra sección mientras hay una búsqueda en curso
    this.loadingService.clearAll();
  }

  /**
   * Busca la comparación de benchmark
   */
  searchBenchmark(): void {
    if (!this.internalValue || this.internalValue <= 0) {
      this.error = 'Por favor ingrese un valor interno válido';
      return;
    }

    // Prevenir múltiples búsquedas simultáneas
    if (this.loading) {
      return;
    }

    this.loading = true;
    this.error = null;
    this.hasSearched = true;
    this.benchmarkData = null;

    this.benchmarkService.getBenchmarkComparison(
      this.selectedIndicator,
      this.internalValue,
      this.selectedProvincia
    ).pipe(
      takeUntil(this.destroy$), // Cancelar si el componente se destruye
      finalize(() => {
        // Asegurar que loading siempre se resetee, incluso si hay errores
        this.loading = false;
        // Forzar detección de cambios después de que termine la operación
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (data) => {
        this.benchmarkData = data;
        
        if (!data) {
          this.error = 'No se encontraron datos para la comparación solicitada';
        } else {
          this.error = null; // Limpiar errores anteriores si hay datos
        }
        
        // Forzar detección de cambios para que la vista se actualice inmediatamente
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error en búsqueda de benchmark:', err);
        this.error = err.message || 'Error al obtener datos. Por favor, intente nuevamente.';
        this.benchmarkData = null;
        
        // Forzar detección de cambios incluso en caso de error
        this.cdr.detectChanges();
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
    this.loading = false;
    
    // Nota: No cancelamos la suscripción aquí porque puede estar en proceso
    // Se cancelará automáticamente cuando se haga una nueva búsqueda (takeUntil)
    // o cuando el componente se destruya (ngOnDestroy)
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

  /**
   * Formatea números con separadores de miles y decimales cuando sea necesario
   */
  formatNumber(value: number): string {
    if (value === null || value === undefined) {
      return 'N/A';
    }
    
    // Si es un número entero grande (> 1000), usar separadores de miles
    if (value >= 1000 && value % 1 === 0) {
      return new Intl.NumberFormat('es-AR', {
        maximumFractionDigits: 0
      }).format(value);
    }
    
    // Para números decimales, mostrar hasta 2 decimales si es necesario
    if (value % 1 !== 0) {
      return new Intl.NumberFormat('es-AR', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2
      }).format(value);
    }
    
    // Números enteros pequeños
    return value.toString();
  }
}

