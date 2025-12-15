import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BarChartComponent } from '../../../shared/components/bar-chart/bar-chart.component';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { ComparisonService, AreaComparisonRequest, AreaComparison } from '../../../core/services/comparison.service';
import { ChartData, ChartOptions } from 'chart.js';

interface AreaRanking {
  nombre: string;
  valor: number;
  desviacion: number;
  estado: 'excelente' | 'bueno' | 'regular' | 'mejorable';
}

interface Brecha {
  titulo: string;
  valor: number;
  tipo: 'positiva' | 'negativa';
  descripcion: string;
  area1: string;
  area2: string;
}

interface Recomendacion {
  area: string;
  prioridad: 'alta' | 'media' | 'baja';
  descripcion: string;
  acciones: string[];
}

interface ResultadosComparativa {
  mejorArea: { nombre: string; valor: number };
  areaOportunidad: { nombre: string; valor: number };
  variabilidad: number;
  descripcionVariabilidad: string;
  unidad: string;
  ranking: AreaRanking[];
  brechas: Brecha[];
  recomendaciones: Recomendacion[];
}

/**
 * Componente para comparativas de áreas
 * 
 * IMPORTANTE - Nota sobre el modelo de datos:
 * En el modelo actual, cada indicador pertenece a UNA SOLA área (relación muchos-a-uno).
 * Sin embargo, este componente permite comparar múltiples áreas con un solo indicador.
 * 
 * Esto funciona de la siguiente manera:
 * - El backend debe buscar registros del mismo TIPO de indicador en diferentes áreas
 * - Por ejemplo: Si se selecciona "Tasa de Cesáreas", el sistema buscará este indicador
 *   (o indicadores similares) en cada una de las áreas seleccionadas
 * - La comparación se hace sobre el VALOR del indicador en cada área, no sobre el indicador mismo
 * 
 * Alternativamente, si el modelo permite que el mismo indicador tenga registros en múltiples áreas
 * (a través de una relación muchos-a-muchos o registros asociados), entonces la comparación
 * es directa: se comparan los valores del mismo indicador medido en diferentes áreas.
 * 
 * NOTA: Actualmente el backend retorna datos simulados (ver ComparisonServiceImpl.cs en el backend)
 */
@Component({
  selector: 'app-comparativas-area',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BarChartComponent],
  templateUrl: './comparativas-area.component.html',
  styleUrls: ['./comparativas-area.component.css']
})
export class ComparativasAreaComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private comparisonService = inject(ComparisonService);

  configForm = new FormGroup({
    indicador: new FormControl<string>('', [Validators.required]),
    periodo: new FormControl<string>('6', [Validators.required]),
    tipoComparacion: new FormControl<string>('completa', [Validators.required]),
    maternidad: new FormControl<boolean>(true),
    neonatologia: new FormControl<boolean>(true),
    uci: new FormControl<boolean>(true),
    quirurgico: new FormControl<boolean>(true),
    ambulatorio: new FormControl<boolean>(true)
  });

  resultados: ResultadosComparativa | null = null;
  chartData: ChartData<'bar'> | null = null;
  chartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  ngOnInit(): void {
    // Inicializar formulario sin datos hardcodeados
    // Limpiar cualquier estado de loading que pueda haber quedado de navegaciones anteriores
    this.loadingService.clearAll();
  }

  generarComparativa(): void {
    if (this.configForm.invalid) {
      this.toastService.showError('Por favor completa todos los campos requeridos');
      return;
    }

    // Verificar que al menos 2 áreas estén seleccionadas
    const areasSeleccionadas = this.obtenerAreasSeleccionadas();
    if (areasSeleccionadas.length < 2) {
      this.toastService.showError('Debes seleccionar al menos 2 áreas para realizar la comparación');
      return;
    }

    // Verificar que se haya seleccionado un indicador
    if (!this.configForm.value.indicador) {
      this.toastService.showError('Debes seleccionar un indicador para comparar');
      return;
    }

    this.loadingService.show();

    // Llamada real al servicio del backend
    const config = this.configForm.value;
    const request: AreaComparisonRequest = {
      indicatorId: this.getIndicatorId(config.indicador!),
      period: config.periodo!,
      comparisonType: config.tipoComparacion!,
      areaIds: this.getAreaIds(areasSeleccionadas)
    };

    // Llamada real al servicio de comparativas
    this.comparisonService.compareAreas(request).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.resultados = this.mapearResultadosServidor(response.data);
          this.crearGraficoComparativa();
          this.toastService.showSuccess('Comparativa generada exitosamente');
        } else {
          throw new Error(response.message || 'Error en la comparación de áreas');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error en comparativa de áreas:', error);
        this.toastService.showError('Error al generar comparativa desde el servidor. Usando datos simulados.');
        
        // Fallback a datos simulados
        this.resultados = this.generarResultadosSimulados(areasSeleccionadas);
        this.crearGraficoComparativa();
      }
    });
  }

  limpiarConfiguracion(): void {
    this.configForm.reset();
    this.resultados = null;
    this.chartData = null;
  }

  private obtenerAreasSeleccionadas(): string[] {
    const areas: string[] = [];
    const formValue = this.configForm.value;
    
    if (formValue.maternidad) areas.push('Maternidad');
    if (formValue.neonatologia) areas.push('Neonatología');
    if (formValue.uci) areas.push('UCI Neonatal');
    if (formValue.quirurgico) areas.push('Quirúrgico');
    if (formValue.ambulatorio) areas.push('Ambulatorio');
    
    return areas;
  }

  private generarResultadosSimulados(areas: string[]): ResultadosComparativa {
    const indicador = this.configForm.value.indicador!;
    const datos = this.generarDatosSimulados(areas, indicador);
    
    // Calcular estadísticas
    const valores = datos.map(d => d.valor);
    const promedio = valores.reduce((sum, val) => sum + val, 0) / valores.length;
    const variabilidad = this.calcularVariabilidad(valores);
    
    // Generar ranking
    const ranking = this.generarRanking(datos, promedio);
    
    // Encontrar mejor área y área con mayor oportunidad
    const mejorArea = ranking[0];
    const areaOportunidad = ranking[ranking.length - 1];
    
    // Generar brechas
    const brechas = this.generarBrechas(ranking);
    
    // Generar recomendaciones
    const recomendaciones = this.generarRecomendaciones(ranking, indicador);
    
    return {
      mejorArea: { nombre: mejorArea.nombre, valor: mejorArea.valor },
      areaOportunidad: { nombre: areaOportunidad.nombre, valor: areaOportunidad.valor },
      variabilidad,
      descripcionVariabilidad: this.obtenerDescripcionVariabilidad(variabilidad),
      unidad: this.obtenerUnidad(indicador),
      ranking,
      brechas,
      recomendaciones
    };
  }

  private generarDatosSimulados(areas: string[], indicador: string): Array<{nombre: string; valor: number}> {
    const datos: Array<{nombre: string; valor: number}> = [];
    
    // Configurar valores base según el indicador
    const configuracion = this.obtenerConfiguracionIndicador(indicador);
    
    areas.forEach(area => {
      let valorBase = configuracion.valorBase;
      
      // Ajustar según el área
      switch (area) {
        case 'Maternidad':
          valorBase *= configuracion.factores.maternidad;
          break;
        case 'Neonatología':
          valorBase *= configuracion.factores.neonatologia;
          break;
        case 'UCI Neonatal':
          valorBase *= configuracion.factores.uci;
          break;
        case 'Quirúrgico':
          valorBase *= configuracion.factores.quirurgico;
          break;
        case 'Ambulatorio':
          valorBase *= configuracion.factores.ambulatorio;
          break;
      }
      
      // Agregar variabilidad aleatoria
      const variacion = (Math.random() - 0.5) * configuracion.variabilidad;
      const valorFinal = Math.max(0, valorBase + variacion);
      
      datos.push({ nombre: area, valor: valorFinal });
    });
    
    return datos;
  }

  private obtenerConfiguracionIndicador(indicador: string): any {
    const configuraciones = {
      'tasa-cesareas': {
        valorBase: 25,
        variabilidad: 10,
        factores: { maternidad: 1.2, neonatologia: 0.8, uci: 0.9, quirurgico: 1.1, ambulatorio: 0.7 }
      },
      'mortalidad-materna': {
        valorBase: 150,
        variabilidad: 30,
        factores: { maternidad: 1.0, neonatologia: 0.6, uci: 1.3, quirurgico: 0.8, ambulatorio: 0.4 }
      },
      'ocupacion-uci': {
        valorBase: 75,
        variabilidad: 15,
        factores: { maternidad: 0.8, neonatologia: 1.1, uci: 1.4, quirurgico: 0.9, ambulatorio: 0.6 }
      },
      'tasa-infeccion': {
        valorBase: 5,
        variabilidad: 2,
        factores: { maternidad: 0.9, neonatologia: 1.2, uci: 1.1, quirurgico: 1.0, ambulatorio: 0.7 }
      },
      'tiempo-estancia': {
        valorBase: 3.5,
        variabilidad: 1,
        factores: { maternidad: 1.1, neonatologia: 1.3, uci: 1.5, quirurgico: 1.0, ambulatorio: 0.8 }
      },
      'satisfaccion-paciente': {
        valorBase: 85,
        variabilidad: 10,
        factores: { maternidad: 1.0, neonatologia: 0.9, uci: 0.8, quirurgico: 1.1, ambulatorio: 1.2 }
      }
    };
    
    return configuraciones[indicador as keyof typeof configuraciones] || configuraciones['tasa-cesareas'];
  }

  private calcularVariabilidad(valores: number[]): number {
    const media = valores.reduce((sum, val) => sum + val, 0) / valores.length;
    const varianza = valores.reduce((sum, val) => sum + Math.pow(val - media, 2), 0) / valores.length;
    const desviacionEstandar = Math.sqrt(varianza);
    return (desviacionEstandar / media) * 100;
  }

  private generarRanking(datos: Array<{nombre: string; valor: number}>, promedio: number): AreaRanking[] {
    // Ordenar por valor (mejor primero para indicadores donde menor es mejor)
    const indicador = this.configForm.value.indicador!;
    const esMejorMenor = this.esIndicadorMejorMenor(indicador);
    
    const datosOrdenados = [...datos].sort((a, b) => 
      esMejorMenor ? a.valor - b.valor : b.valor - a.valor
    );
    
    return datosOrdenados.map((dato, index) => {
      const desviacion = ((dato.valor - promedio) / promedio) * 100;
      const estado = this.determinarEstado(desviacion, esMejorMenor);
      
      return {
        nombre: dato.nombre,
        valor: dato.valor,
        desviacion,
        estado
      };
    });
  }

  private esIndicadorMejorMenor(indicador: string): boolean {
    const indicadoresMejorMenor = [
      'tasa-cesareas', 'mortalidad-materna', 'tasa-infeccion', 
      'tiempo-estancia'
    ];
    return indicadoresMejorMenor.includes(indicador);
  }

  private determinarEstado(desviacion: number, esMejorMenor: boolean): 'excelente' | 'bueno' | 'regular' | 'mejorable' {
    const umbral = esMejorMenor ? -desviacion : desviacion;
    
    if (umbral > 15) return 'excelente';
    if (umbral > 5) return 'bueno';
    if (umbral > -5) return 'regular';
    return 'mejorable';
  }

  private generarBrechas(ranking: AreaRanking[]): Brecha[] {
    const brechas: Brecha[] = [];
    
    if (ranking.length >= 2) {
      // Brecha entre mejor y peor área
      const mejor = ranking[0];
      const peor = ranking[ranking.length - 1];
      const brechaTotal = Math.abs(mejor.desviacion - peor.desviacion);
      
      brechas.push({
        titulo: 'Brecha Total',
        valor: brechaTotal,
        tipo: 'negativa',
        descripcion: 'Diferencia entre el mejor y peor rendimiento',
        area1: mejor.nombre,
        area2: peor.nombre
      });
      
      // Brecha entre áreas consecutivas
      for (let i = 0; i < ranking.length - 1; i++) {
        const actual = ranking[i];
        const siguiente = ranking[i + 1];
        const brecha = Math.abs(actual.desviacion - siguiente.desviacion);
        
        if (brecha > 5) {
          brechas.push({
            titulo: `Brecha ${i + 1}`,
            valor: brecha,
            tipo: 'negativa',
            descripcion: 'Diferencia significativa entre áreas consecutivas',
            area1: actual.nombre,
            area2: siguiente.nombre
          });
        }
      }
    }
    
    return brechas.slice(0, 3); // Máximo 3 brechas
  }

  private generarRecomendaciones(ranking: AreaRanking[], indicador: string): Recomendacion[] {
    const recomendaciones: Recomendacion[] = [];
    
    // Recomendación para el área con mayor oportunidad
    const areaOportunidad = ranking[ranking.length - 1];
    if (areaOportunidad.estado === 'mejorable') {
      recomendaciones.push({
        area: areaOportunidad.nombre,
        prioridad: 'alta',
        descripcion: `Implementar medidas urgentes para mejorar el rendimiento en ${this.obtenerNombreIndicador(indicador)}`,
        acciones: [
          'Revisar protocolos actuales',
          'Capacitar al personal',
          'Implementar mejoras de procesos',
          'Establecer monitoreo continuo'
        ]
      });
    }
    
    // Recomendación para áreas regulares
    const areasRegulares = ranking.filter(a => a.estado === 'regular');
    areasRegulares.forEach(area => {
      recomendaciones.push({
        area: area.nombre,
        prioridad: 'media',
        descripcion: `Identificar oportunidades de mejora específicas para ${this.obtenerNombreIndicador(indicador)}`,
        acciones: [
          'Analizar mejores prácticas de otras áreas',
          'Implementar mejoras incrementales',
          'Establecer metas de mejora'
        ]
      });
    });
    
    // Recomendación para áreas excelentes
    const areasExcelentes = ranking.filter(a => a.estado === 'excelente');
    areasExcelentes.forEach(area => {
      recomendaciones.push({
        area: area.nombre,
        prioridad: 'baja',
        descripcion: `Mantener el excelente rendimiento y compartir mejores prácticas`,
        acciones: [
          'Documentar mejores prácticas',
          'Compartir experiencias con otras áreas',
          'Mantener estándares actuales'
        ]
      });
    });
    
    return recomendaciones.slice(0, 5); // Máximo 5 recomendaciones
  }

  private obtenerDescripcionVariabilidad(variabilidad: number): string {
    if (variabilidad < 10) return 'Baja variabilidad - Consistencia entre áreas';
    if (variabilidad < 25) return 'Moderada variabilidad - Algunas diferencias';
    return 'Alta variabilidad - Oportunidades de estandarización';
  }

  private obtenerUnidad(indicador: string): string {
    const unidades = {
      'tasa-cesareas': '%',
      'mortalidad-materna': 'por 100k',
      'ocupacion-uci': '%',
      'tasa-infeccion': '%',
      'tiempo-estancia': 'días',
      'satisfaccion-paciente': 'puntos'
    };
    
    return unidades[indicador as keyof typeof unidades] || '';
  }

  private obtenerNombreIndicador(indicador: string): string {
    const nombres = {
      'tasa-cesareas': 'Tasa de Cesáreas',
      'mortalidad-materna': 'Mortalidad Materna',
      'ocupacion-uci': 'Ocupación UCI',
      'tasa-infeccion': 'Tasa de Infección',
      'tiempo-estancia': 'Tiempo de Estancia',
      'satisfaccion-paciente': 'Satisfacción del Paciente'
    };
    
    return nombres[indicador as keyof typeof nombres] || indicador;
  }

  private crearGraficoComparativa(): void {
    if (!this.resultados) return;
    
    this.chartData = {
      labels: this.resultados.ranking.map(r => r.nombre),
      datasets: [
        {
          label: this.obtenerNombreIndicador(this.configForm.value.indicador!),
          data: this.resultados.ranking.map(r => r.valor),
          backgroundColor: this.resultados.ranking.map(r => {
            switch (r.estado) {
              case 'excelente': return 'rgba(16, 185, 129, 0.8)';
              case 'bueno': return 'rgba(59, 130, 246, 0.8)';
              case 'regular': return 'rgba(245, 158, 11, 0.8)';
              case 'mejorable': return 'rgba(239, 68, 68, 0.8)';
              default: return 'rgba(107, 114, 128, 0.8)';
            }
          }),
          borderColor: this.resultados.ranking.map(r => {
            switch (r.estado) {
              case 'excelente': return 'rgba(16, 185, 129, 1)';
              case 'bueno': return 'rgba(59, 130, 246, 1)';
              case 'regular': return 'rgba(245, 158, 11, 1)';
              case 'mejorable': return 'rgba(239, 68, 68, 1)';
              default: return 'rgba(107, 114, 128, 1)';
            }
          }),
          borderWidth: 2
        }
      ]
    };
  }

  // =================== MÉTODOS AUXILIARES PARA INTEGRACIÓN REAL ===================

  private getIndicatorId(indicador: string): number {
    // Mapeo de indicadores a IDs reales (cuando esté disponible)
    const indicatorMap: { [key: string]: number } = {
      'tasa-cesareas': 1,
      'mortalidad-materna': 2,
      'ocupacion-uci': 3,
      'tasa-infeccion': 4,
      'tiempo-estancia': 5,
      'satisfaccion-paciente': 6,
      'eficiencia-operativa': 7
    };
    return indicatorMap[indicador] || 1;
  }

  private getAreaIds(areas: string[]): number[] {
    // Mapeo de áreas a IDs reales (cuando esté disponible)
    // Nota: Normalizamos los nombres para el mapeo
    const areaMap: { [key: string]: number } = {
      'maternidad': 1,
      'neonatología': 2,
      'neonatologia': 2,
      'uci neonatal': 3,
      'uci': 3,
      'quirúrgico': 4,
      'quirurgico': 4,
      'ambulatorio': 5,
      'pediatria': 6,
      'cardiologia': 7,
      'oncologia': 8
    };
    
    return areas.map(area => {
      const normalizedArea = area.toLowerCase().trim();
      return areaMap[normalizedArea] || areaMap[area.toLowerCase()] || 1;
    });
  }

  /**
   * Traduce estados del backend (en inglés) al español para la interfaz
   */
  private traducirEstado(estado: string): 'excelente' | 'bueno' | 'regular' | 'mejorable' {
    const estadoNormalizado = estado.toLowerCase().trim();
    
    const traducciones: { [key: string]: 'excelente' | 'bueno' | 'regular' | 'mejorable' } = {
      'excellent': 'excelente',
      'good': 'bueno',
      'average': 'regular',
      'needs_improvement': 'mejorable',
      'needs improvement': 'mejorable',
      // También soporta estados ya en español (por si acaso)
      'excelente': 'excelente',
      'bueno': 'bueno',
      'regular': 'regular',
      'mejorable': 'mejorable'
    };
    
    return traducciones[estadoNormalizado] || 'regular';
  }

  /**
   * Traduce prioridades del backend al español
   */
  private traducirPrioridad(prioridad: string): 'alta' | 'media' | 'baja' {
    const prioridadNormalizada = prioridad.toLowerCase().trim();
    
    const traducciones: { [key: string]: 'alta' | 'media' | 'baja' } = {
      'high': 'alta',
      'medium': 'media',
      'low': 'baja',
      // También soporta prioridades ya en español
      'alta': 'alta',
      'media': 'media',
      'baja': 'baja'
    };
    
    return traducciones[prioridadNormalizada] || 'media';
  }

  private mapearResultadosServidor(data: AreaComparison): ResultadosComparativa {
    return {
      mejorArea: {
        nombre: data.bestArea.name,
        valor: data.bestArea.value
      },
      areaOportunidad: {
        nombre: data.opportunityArea.name,
        valor: data.opportunityArea.value
      },
      variabilidad: data.variability,
      descripcionVariabilidad: data.variabilityDescription,
      unidad: data.unit,
      // Mapear y traducir estados del ranking
      ranking: data.ranking.map(area => ({
        nombre: area.areaName,
        valor: area.value,
        desviacion: area.deviation,
        estado: this.traducirEstado(area.status)
      })),
      // Mapear brechas y traducir tipo si es necesario
      brechas: data.gaps.map(gap => ({
        titulo: gap.title,
        valor: gap.value,
        tipo: gap.type === 'positive' ? 'positiva' : 'negativa',
        descripcion: gap.description,
        area1: gap.area1,
        area2: gap.area2
      })),
      // Mapear recomendaciones y traducir prioridades
      recomendaciones: data.recommendations.map(rec => ({
        area: rec.areaName,
        prioridad: this.traducirPrioridad(rec.priority),
        descripcion: rec.description,
        acciones: rec.actions || []
      }))
    };
  }
}
