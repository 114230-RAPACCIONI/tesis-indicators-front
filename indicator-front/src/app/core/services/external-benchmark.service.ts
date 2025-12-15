import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, map, of, timeout, throwError } from 'rxjs';
import { environment } from '../../../environmets/environment';
import {
  ApiResponse,
  BenchmarkComparison,
  HealthIndicatorComparison,
  WhoBenchmarkData,
  PromediosNacionales,
  ConsultasAmbulatorias,
  ProfesionalesSalud
} from '../models/benchmark.model';

@Injectable({
  providedIn: 'root'
})
export class ExternalBenchmarkService {
  private readonly apiUrl = `${environment.apiUrl}/api/ExternalBenchmark`;

  constructor(private http: HttpClient) { }

  /**
   * Obtiene comparación de benchmark completa para un indicador
   */
  getBenchmarkComparison(
    indicatorType: string,
    internalValue: number,
    provincia: string = 'Buenos Aires'
  ): Observable<BenchmarkComparison | null> {
    const params = new HttpParams()
      .set('internalValue', internalValue.toString())
      .set('provincia', provincia);

    return this.http.get<ApiResponse<BenchmarkComparison>>(
      `${this.apiUrl}/comparison/${indicatorType}`,
      { params }
    ).pipe(
      timeout(30000), // Timeout de 30 segundos
      map(response => response.success ? response.data : null),
      catchError(error => {
        console.error('Error al obtener benchmark:', error);
        
        // Si es un error de timeout, lanzamos un error específico
        if (error.name === 'TimeoutError' || error.message?.includes('timeout')) {
          return throwError(() => new Error('La solicitud tardó demasiado. Por favor, intente nuevamente.'));
        }
        
        // Para otros errores, retornamos null para mantener compatibilidad
        return of(null);
      })
    );
  }

  /**
   * Obtiene datos de camas hospitalarias de WHO
   */
  getWhoHospitalBeds(startYear: number = 2015): Observable<HealthIndicatorComparison[]> {
    const params = new HttpParams().set('startYear', startYear.toString());

    return this.http.get<ApiResponse<HealthIndicatorComparison[]>>(
      `${this.apiUrl}/who/hospital-beds`,
      { params }
    ).pipe(
      map(response => response.success ? response.data : []),
      catchError(error => {
        console.error('Error al obtener datos WHO:', error);
        return of([]);
      })
    );
  }

  /**
   * Obtiene benchmark de salud internacional de WHO
   */
  getWhoHealthBenchmark(startYear: number = 2015): Observable<WhoBenchmarkData> {
    const params = new HttpParams().set('startYear', startYear.toString());

    return this.http.get<ApiResponse<WhoBenchmarkData>>(
      `${this.apiUrl}/who/health-benchmark`,
      { params }
    ).pipe(
      map(response => response.success ? response.data : {}),
      catchError(error => {
        console.error('Error al obtener benchmark WHO:', error);
        return of({});
      })
    );
  }

  /**
   * Obtiene consultas ambulatorias de Argentina por provincia
   */
  getConsultasAmbulatorias(provincia: string, anio?: number): Observable<ConsultasAmbulatorias[]> {
    let params = new HttpParams().set('provincia', provincia);

    if (anio) {
      params = params.set('anio', anio.toString());
    }

    return this.http.get<ApiResponse<ConsultasAmbulatorias[]>>(
      `${this.apiUrl}/argentina/consultas-ambulatorias`,
      { params }
    ).pipe(
      map(response => response.success ? response.data : []),
      catchError(error => {
        console.error('Error al obtener consultas ambulatorias:', error);
        return of([]);
      })
    );
  }

  /**
   * Obtiene profesionales de salud por jurisdicción
   */
  getProfesionalesSalud(jurisdiccion: string, anio?: number): Observable<ProfesionalesSalud[]> {
    let params = new HttpParams().set('jurisdiccion', jurisdiccion);

    if (anio) {
      params = params.set('anio', anio.toString());
    }

    return this.http.get<ApiResponse<ProfesionalesSalud[]>>(
      `${this.apiUrl}/argentina/profesionales-salud`,
      { params }
    ).pipe(
      map(response => response.success ? response.data : []),
      catchError(error => {
        console.error('Error al obtener profesionales:', error);
        return of([]);
      })
    );
  }

  /**
   * Obtiene promedios nacionales de Argentina
   */
  getPromediosNacionales(anio: number): Observable<PromediosNacionales> {
    const params = new HttpParams().set('anio', anio.toString());

    return this.http.get<ApiResponse<PromediosNacionales>>(
      `${this.apiUrl}/argentina/promedios-nacionales`,
      { params }
    ).pipe(
      map(response => response.success ? response.data : {}),
      catchError(error => {
        console.error('Error al obtener promedios:', error);
        return of({});
      })
    );
  }

  /**
   * Limpia la caché de benchmarks (solo Admin)
   */
  clearCache(): Observable<boolean> {
    return this.http.post<ApiResponse<any>>(
      `${this.apiUrl}/clear-cache`,
      {}
    ).pipe(
      map(response => response.success),
      catchError(error => {
        console.error('Error al limpiar caché:', error);
        return of(false);
      })
    );
  }

  /**
   * Obtiene recursos disponibles en Datos Abiertos Argentina
   */
  getAvailableResources(): Observable<string[]> {
    return this.http.get<ApiResponse<string[]>>(
      `${this.apiUrl}/argentina/available-resources`
    ).pipe(
      map(response => response.success ? response.data : []),
      catchError(error => {
        console.error('Error al obtener recursos:', error);
        return of([]);
      })
    );
  }

  /**
   * Calcula el color del indicador basado en la variación
   */
  getVariationColor(variation: number | undefined): string {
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
   * Formatea la variación para mostrar
   */
  formatVariation(variation: number | undefined): string {
    if (variation === undefined || variation === null) {
      return 'N/A';
    }

    const sign = variation >= 0 ? '+' : '';
    return `${sign}${variation.toFixed(2)}%`;
  }

  /**
   * Obtiene el icono según el status
   */
  getStatusIcon(status: string): string {
    if (status.includes('Por encima')) {
      return 'bi-arrow-up-circle-fill text-success';
    } else if (status.includes('Por debajo')) {
      return 'bi-arrow-down-circle-fill text-danger';
    } else {
      return 'bi-dash-circle-fill text-warning';
    }
  }
}

