import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface DescriptiveStatisticsResponse {
  indicatorId: number;
  period: string;
  sampleSize: number;
  statistics: {
    Media: number;
    Mediana: number;
    Moda: number;
    DesviacionEstandar: number;
    Varianza: number;
    CoeficienteVariacion: number;
    Rango: number;
    RangoIntercuartilico: number;
    Asimetria: number;
    Curtosis: number;
    Minimo: number;
    Maximo: number;
    Q1: number;
    Q3: number;
    D1: number;
    D9: number;
    P10: number;
    P90: number;
  };
  interpretation: string;
}

export interface PercentilesResponse {
  indicatorId: number;
  period: string;
  sampleSize: number;
  percentiles: { [key: string]: number };
}

export interface CorrelationResponse {
  indicator1Id: number;
  indicator2Id: number;
  period: string;
  sampleSize: number;
  correlation: number;
  interpretation: string;
}

export interface TTestResponse {
  indicatorId: number;
  period1: string;
  period2: string;
  sampleSize1: number;
  sampleSize2: number;
  tStatistic: number;
  degreesOfFreedom: number;
  pValue: number;
  significance: string;
}

@Injectable({
  providedIn: 'root'
})
export class StatisticsService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.indicatorApiUrl}/statistics`;

  /**
   * Calcular estadísticas descriptivas completas
   */
  calculateDescriptiveStatistics(
    indicatorId: number, 
    period: string, 
    areaId?: number
  ): Observable<DescriptiveStatisticsResponse> {
    const request = {
      period,
      areaId: areaId || null
    };

    return this.http.post<DescriptiveStatisticsResponse>(
      `${this.apiUrl}/descriptive/${indicatorId}`,
      request
    );
  }

  /**
   * Calcular percentiles específicos
   */
  calculatePercentiles(
    indicatorId: number,
    percentiles: number[],
    period: string,
    areaId?: number
  ): Observable<PercentilesResponse> {
    const request = {
      period,
      percentiles,
      areaId: areaId || null
    };

    return this.http.post<PercentilesResponse>(
      `${this.apiUrl}/percentiles/${indicatorId}`,
      request
    );
  }

  /**
   * Calcular cuartiles y deciles
   */
  calculateQuartilesAndDeciles(
    indicatorId: number,
    period: string,
    areaId?: number
  ): Observable<{
    indicatorId: number;
    period: string;
    sampleSize: number;
    quartiles: { [key: string]: number };
    deciles: { [key: string]: number };
  }> {
    const request = {
      period,
      areaId: areaId || null
    };

    return this.http.post(
      `${this.apiUrl}/quartiles-deciles/${indicatorId}`,
      request
    );
  }

  /**
   * Calcular correlación entre dos indicadores
   */
  calculateCorrelation(
    indicator1Id: number,
    indicator2Id: number,
    period: string,
    areaId?: number
  ): Observable<CorrelationResponse> {
    const request = {
      indicator1Id,
      indicator2Id,
      period,
      areaId: areaId || null
    };

    return this.http.post<CorrelationResponse>(
      `${this.apiUrl}/correlation`,
      request
    );
  }

  /**
   * Realizar test t para comparar dos períodos
   */
  performTTest(
    indicatorId: number,
    period1: string,
    period2: string,
    areaId?: number
  ): Observable<TTestResponse> {
    const request = {
      period1,
      period2,
      areaId: areaId || null
    };

    return this.http.post<TTestResponse>(
      `${this.apiUrl}/t-test/${indicatorId}`,
      request
    );
  }

  /**
   * Obtener matriz de correlación para múltiples indicadores
   */
  calculateCorrelationMatrix(
    indicatorIds: number[],
    period: string,
    areaId?: number
  ): Observable<{
    period: string;
    sampleSize: number;
    correlationMatrix: { [key: string]: number };
    indicators: { id: number; name: string }[];
  }> {
    const request = {
      indicatorIds,
      period,
      areaId: areaId || null
    };

    return this.http.post(
      `${this.apiUrl}/correlation-matrix`,
      request
    );
  }

  /**
   * Realizar test de chi-cuadrado
   */
  performChiSquareTest(
    indicatorId: number,
    observedValues: number[],
    expectedValues: number[],
    period: string,
    areaId?: number
  ): Observable<{
    indicatorId: number;
    period: string;
    sampleSize: number;
    chiSquareStatistic: number;
    degreesOfFreedom: number;
    pValue: number;
    significance: string;
  }> {
    const request = {
      observedValues,
      expectedValues,
      period,
      areaId: areaId || null
    };

    return this.http.post(
      `${this.apiUrl}/chi-square/${indicatorId}`,
      request
    );
  }

  /**
   * Calcular análisis de varianza (ANOVA) básico
   */
  performAnova(
    indicatorId: number,
    groups: { name: string; period: string }[],
    areaId?: number
  ): Observable<{
    indicatorId: number;
    groups: { name: string; period: string; sampleSize: number; mean: number }[];
    fStatistic: number;
    degreesOfFreedomBetween: number;
    degreesOfFreedomWithin: number;
    pValue: number;
    significance: string;
  }> {
    const request = {
      groups,
      areaId: areaId || null
    };

    return this.http.post(
      `${this.apiUrl}/anova/${indicatorId}`,
      request
    );
  }

  /**
   * Obtener resumen estadístico completo
   */
  getCompleteStatisticalSummary(
    indicatorId: number,
    period: string,
    areaId?: number
  ): Observable<{
    indicatorId: number;
    period: string;
    sampleSize: number;
    descriptive: DescriptiveStatisticsResponse['statistics'];
    percentiles: { [key: string]: number };
    quartiles: { [key: string]: number };
    deciles: { [key: string]: number };
    interpretation: string;
    recommendations: string[];
  }> {
    const request = {
      period,
      areaId: areaId || null
    };

    return this.http.post(
      `${this.apiUrl}/complete-summary/${indicatorId}`,
      request
    );
  }

  /**
   * Exportar resultados estadísticos
   */
  exportStatistics(
    indicatorId: number,
    period: string,
    format: 'excel' | 'pdf' | 'csv' = 'excel',
    areaId?: number
  ): Observable<Blob> {
    const params = new URLSearchParams({
      period,
      format,
      ...(areaId && { areaId: areaId.toString() })
    });

    return this.http.get(
      `${this.apiUrl}/export/${indicatorId}?${params.toString()}`,
      { responseType: 'blob' }
    );
  }

  /**
   * Obtener datos históricos para análisis
   */
  getHistoricalData(
    indicatorId: number,
    period: string,
    areaId?: number
  ): Observable<{
    indicatorId: number;
    period: string;
    data: {
      date: string;
      value: number;
      areaName: string;
    }[];
  }> {
    const params = new URLSearchParams({
      period,
      ...(areaId && { areaId: areaId.toString() })
    });

    return this.http.get(
      `${this.apiUrl}/historical-data/${indicatorId}?${params.toString()}`
    );
  }

  /**
   * Validar datos para análisis estadístico
   */
  validateDataForAnalysis(
    indicatorId: number,
    period: string,
    areaId?: number
  ): Observable<{
    isValid: boolean;
    sampleSize: number;
    issues: string[];
    recommendations: string[];
  }> {
    const request = {
      period,
      areaId: areaId || null
    };

    return this.http.post(
      `${this.apiUrl}/validate/${indicatorId}`,
      request
    );
  }
}
