import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AssistantService, AskRequest, AssistantResponse, ChatHistory, AssistantSuggestion, LlmUsageSummary, LlmCostProjection } from '../../core/services/assistant.service';
import { LoadingService } from '../../core/services/loading.service';
import { ToastService } from '../../core/services/toast.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assistant.component.html',
  styleUrls: ['./assistant.component.css']
})
export class AssistantComponent implements OnInit {
  private readonly assistantService = inject(AssistantService);
  private readonly loadingService = inject(LoadingService);
  private readonly toastService = inject(ToastService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);

  question: string = '';
  chatHistory: ChatHistory[] = [];
  suggestions: AssistantSuggestion[] = [];
  popularQuestions: string[] = [];
  loading = false;
  showSuggestions = true;
  showHistory = true;
  currentResponse: AssistantResponse | null = null;

  // New features
  showMetrics = false;
  metricsData: LlmUsageSummary | null = null;
  costProjection: LlmCostProjection | null = null;
  generatingReport = false;
  reportContext: string = '';
  generatedReport: string = '';

  ngOnInit(): void {
    this.loadSuggestions();
    this.loadPopularQuestions();
    this.showHistory = false;
    this.loadChatHistory();
  }

  formatAnswer(answer: string | null | undefined): SafeHtml {
    if (!answer) {
      return this.sanitizer.bypassSecurityTrustHtml('');
    }

    const lines = answer
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    const htmlParts: string[] = [];
    let listItems: string[] = [];

    const flushList = () => {
      if (listItems.length === 0) {
        return;
      }
      const listHtml = `<ul>${listItems.map(item => `<li>${item}</li>`).join('')}</ul>`;
      htmlParts.push(listHtml);
      listItems = [];
    };

    const inlineFormat = (text: string) =>
      text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>');

    for (const line of lines) {
      if (/^[-*•]\s+/.test(line)) {
        listItems.push(inlineFormat(line.replace(/^[-*•]\s+/, '')));
        continue;
      }

      if (/^\d+\.\s+/.test(line)) {
        listItems.push(inlineFormat(line.replace(/^\d+\.\s+/, '')));
        continue;
      }

      flushList();
      htmlParts.push(`<p>${inlineFormat(line)}</p>`);
    }

    flushList();

    return this.sanitizer.bypassSecurityTrustHtml(htmlParts.join(''));
  }

  goBackOrDefault(defaultRoute: string = '/dashboard') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  askQuestion(): void {
    if (!this.question.trim()) {
      this.toastService.error('Por favor ingrese una pregunta');
      return;
    }

    this.loading = true;

    const request: AskRequest = {
      question: this.question.trim(),
      context: 'Sistema de indicadores hospitalarios'
    };

    this.assistantService.askQuestion(request).subscribe({
      next: (response) => {
        if (response.success) {
          this.currentResponse = response.data;
          this.addToChatHistory(this.question, response.data.answer);
          this.question = '';
          this.toastService.success('Respuesta generada exitosamente');
        } else {
          this.toastService.error(response.message || 'Error al procesar la pregunta');
        }
      },
      error: (error) => {
        this.toastService.error('Error al comunicarse con el asistente');
        console.error('Error asking question:', error);

        // Fallback a respuesta simulada en caso de error
        const fallbackResponse = this.generateResponse(this.question.toLowerCase());
        this.currentResponse = {
          id: Date.now(),
          question: this.question,
          answer: fallbackResponse.answer,
          confidence: fallbackResponse.confidence,
          sources: fallbackResponse.sources,
          createdAt: new Date().toISOString(),
          userId: 1
        };
        this.addToChatHistory(this.question, this.currentResponse.answer);
        this.question = '';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  generateResponse(question: string): { answer: string; confidence: number; sources: string[] } {
    // Respuestas dinámicas basadas en palabras clave
    if (question.includes('indicador') || question.includes('indicadores')) {
      if (question.includes('calcular') || question.includes('cálculo')) {
        return {
          answer: 'Los indicadores se calculan utilizando fórmulas específicas según el tipo. Por ejemplo, la tasa de ocupación se calcula dividiendo el número de camas ocupadas entre el total de camas disponibles, multiplicado por 100. Para indicadores de calidad, se consideran eventos adversos y resultados de salud.',
          confidence: 0.92,
          sources: ['Manual de Indicadores Hospitalarios', 'Protocolos de Cálculo', 'Guía de Métricas']
        };
      } else if (question.includes('tipos') || question.includes('clases')) {
        return {
          answer: 'Los indicadores hospitalarios se clasifican en: 1) Indicadores de Proceso (eficiencia operativa), 2) Indicadores de Resultado (calidad de atención), 3) Indicadores de Estructura (recursos disponibles), y 4) Indicadores de Seguridad (eventos adversos). Cada tipo mide aspectos diferentes del funcionamiento hospitalario.',
          confidence: 0.88,
          sources: ['Clasificación de Indicadores', 'Estándares de Calidad Hospitalaria']
        };
      } else {
        return {
          answer: 'Los indicadores hospitalarios son métricas que permiten medir y evaluar la calidad de la atención médica, eficiencia operativa y resultados de salud. Incluyen tasas de ocupación, mortalidad, infecciones nosocomiales, tiempo de espera y satisfacción del paciente.',
          confidence: 0.85,
          sources: ['Manual de Indicadores Hospitalarios', 'Protocolos de Calidad']
        };
      }
    } else if (question.includes('reporte') || question.includes('reportes')) {
      if (question.includes('generar') || question.includes('crear')) {
        return {
          answer: 'Para generar reportes: 1) Ve a la sección "Reportes", 2) Selecciona el tipo de reporte (mensual, trimestral, anual), 3) Define el período de tiempo, 4) Selecciona los indicadores a incluir, 5) Haz clic en "Generar Reporte". Los reportes se pueden exportar en PDF o Excel.',
          confidence: 0.90,
          sources: ['Manual de Usuario - Reportes', 'Guía de Exportación']
        };
      } else {
        return {
          answer: 'Los reportes del sistema incluyen: Reportes de Indicadores (tendencias y comparativas), Reportes de Áreas (desempeño por departamento), Reportes de Alertas (eventos que requieren atención), y Reportes de Auditoría (cumplimiento de estándares).',
          confidence: 0.87,
          sources: ['Catálogo de Reportes', 'Manual de Usuario']
        };
      }
    } else if (question.includes('sistema') || question.includes('usar')) {
      return {
        answer: 'El sistema de indicadores hospitalarios permite: 1) Registrar datos de indicadores, 2) Visualizar tendencias y comparativas, 3) Generar reportes automáticos, 4) Configurar alertas, 5) Gestionar usuarios y permisos. Para comenzar, navega por las diferentes secciones del menú principal.',
        confidence: 0.89,
        sources: ['Manual de Usuario', 'Guía de Primeros Pasos']
      };
    } else if (question.includes('mortalidad') || question.includes('tasa')) {
      return {
        answer: 'La tasa de mortalidad hospitalaria se calcula como: (Número de fallecimientos / Número total de egresos) × 100. Se considera un indicador crítico de calidad y se monitorea mensualmente. Los valores esperados varían según el tipo de hospital y complejidad de casos.',
        confidence: 0.94,
        sources: ['Protocolos de Cálculo', 'Estándares de Calidad', 'Guía de Métricas']
      };
    } else if (question.includes('ocupación') || question.includes('camas')) {
      return {
        answer: 'La tasa de ocupación de camas se calcula: (Camas ocupadas / Total de camas disponibles) × 100. Una ocupación óptima está entre 70-85%. Valores muy altos pueden indicar sobrecarga del sistema, mientras que valores muy bajos sugieren subutilización de recursos.',
        confidence: 0.91,
        sources: ['Manual de Indicadores', 'Protocolos de Gestión Hospitalaria']
      };
    } else if (question.includes('obligatorio') || question.includes('requerido')) {
      return {
        answer: 'Los indicadores obligatorios incluyen: Tasa de mortalidad, Tasa de ocupación, Tiempo promedio de estadía, Tasa de reinternación, Tasa de infecciones nosocomiales, y Satisfacción del paciente. Estos son requeridos por las autoridades sanitarias y deben reportarse mensualmente.',
        confidence: 0.93,
        sources: ['Reglamentación Sanitaria', 'Estándares Obligatorios', 'Guía de Cumplimiento']
      };
    } else if (question.includes('gráfico') || question.includes('tendencia')) {
      return {
        answer: 'Los gráficos de tendencia muestran la evolución de los indicadores a lo largo del tiempo. Para interpretarlos: 1) Identifica la línea de tendencia (ascendente, descendente o estable), 2) Observa los picos y valles (eventos especiales), 3) Compara con metas establecidas, 4) Analiza la variabilidad de los datos.',
        confidence: 0.86,
        sources: ['Guía de Interpretación de Gráficos', 'Manual de Análisis de Datos']
      };
    } else if (question.includes('exportar') || question.includes('excel')) {
      return {
        answer: 'Para exportar datos: 1) Ve a la sección correspondiente (Indicadores, Reportes, etc.), 2) Aplica los filtros deseados, 3) Haz clic en el botón "Exportar a Excel" (ícono verde), 4) El archivo se descargará automáticamente. También puedes exportar a PDF usando el botón rojo.',
        confidence: 0.88,
        sources: ['Manual de Exportación', 'Guía de Usuario']
      };
    } else if (question.includes('diferencia') || question.includes('proceso') || question.includes('resultado')) {
      return {
        answer: 'Indicadores de Proceso: Miden las actividades y procedimientos (ej: tiempo de espera, protocolos seguidos). Indicadores de Resultado: Miden los efectos finales en el paciente (ej: mortalidad, satisfacción, complicaciones). Los de proceso son más fáciles de modificar, mientras que los de resultado son más importantes para evaluar calidad.',
        confidence: 0.89,
        sources: ['Clasificación de Indicadores', 'Manual de Calidad Hospitalaria']
      };
    } else {
      return {
        answer: 'Entiendo tu pregunta sobre el sistema de indicadores hospitalarios. Te recomiendo ser más específico para obtener una respuesta más precisa. Puedes preguntar sobre: cálculo de indicadores, tipos de reportes, uso del sistema, tasas específicas, o cualquier otra funcionalidad.',
        confidence: 0.75,
        sources: ['Manual de Usuario', 'Guía de Preguntas Frecuentes']
      };
    }
  }

  loadSuggestions(): void {
    this.assistantService.getSuggestions().subscribe({
      next: (response) => {
        if (response.success) {
          this.suggestions = response.data;
        } else {
          // Fallback a datos de prueba en caso de error
          this.loadFallbackSuggestions();
        }
      },
      error: (error) => {
        console.error('Error loading suggestions:', error);
        // Fallback a datos de prueba en caso de error
        this.loadFallbackSuggestions();
      }
    });
  }

  private loadFallbackSuggestions(): void {
    this.suggestions = [
      {
        id: 1,
        title: '¿Cómo calcular el indicador de ocupación?',
        description: 'Aprende a calcular el porcentaje de ocupación de camas en el hospital',
        category: 'Indicadores',
        relevance: 95
      },
      {
        id: 2,
        title: '¿Qué son los indicadores de calidad?',
        description: 'Descubre los diferentes tipos de indicadores de calidad hospitalaria',
        category: 'Reportes',
        relevance: 88
      },
      {
        id: 3,
        title: '¿Cómo generar reportes mensuales?',
        description: 'Guía paso a paso para generar reportes de indicadores mensuales',
        category: 'Reportes',
        relevance: 92
      }
    ];
  }

  loadPopularQuestions(): void {
    this.assistantService.getPopularQuestions().subscribe({
      next: (response) => {
        if (response.success) {
          this.popularQuestions = response.data;
        } else {
          // Fallback a datos de prueba en caso de error
          this.loadFallbackPopularQuestions();
        }
      },
      error: (error) => {
        console.error('Error loading popular questions:', error);
        // Fallback a datos de prueba en caso de error
        this.loadFallbackPopularQuestions();
      }
    });
  }

  private loadFallbackPopularQuestions(): void {
    this.popularQuestions = [
      '¿Cómo se calcula la tasa de mortalidad?',
      '¿Qué indicadores son obligatorios?',
      '¿Cómo interpretar los gráficos de tendencia?',
      '¿Cuál es la diferencia entre indicadores de proceso y resultado?',
      '¿Cómo exportar datos a Excel?'
    ];
  }

  loadChatHistory(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      this.assistantService.getChatHistory(user.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.chatHistory = response.data;
          } else {
            // Fallback a historial vacío en caso de error
            this.chatHistory = [];
          }
        },
        error: (error) => {
          console.error('Error loading chat history:', error);
          // Fallback a historial vacío en caso de error
          this.chatHistory = [];
        }
      });
    } else {
      // Si no hay usuario, historial vacío
      this.chatHistory = [];
    }
  }

  addToChatHistory(question: string, answer: string): void {
    const newChat: ChatHistory = {
      id: Date.now(),
      question: question,
      answer: answer,
      timestamp: new Date().toISOString(),
      userId: JSON.parse(localStorage.getItem('user') || '{}').id || 0
    };
    this.chatHistory.unshift(newChat);
  }

  useSuggestion(suggestion: AssistantSuggestion): void {
    this.question = suggestion.title;
    this.showSuggestions = false;
  }

  usePopularQuestion(question: string): void {
    this.question = question;
  }

  clearChatHistory(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      this.assistantService.clearChatHistory(user.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.chatHistory = [];
            this.showHistory = false;
            this.toastService.success('Historial de chat limpiado');
          } else {
            this.toastService.error('Error al limpiar el historial');
          }
        },
        error: (error) => {
          this.toastService.error('Error al limpiar el historial');
          console.error('Error clearing chat history:', error);
          // Fallback: limpiar localmente aunque falle el backend
          this.chatHistory = [];
        }
      });
    } else {
      // Si no hay usuario, limpiar localmente
      this.chatHistory = [];
      this.toastService.success('Historial de chat limpiado');
    }
  }

  rateResponse(responseId: number, rating: number): void {
    this.assistantService.rateResponse(responseId, rating).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Calificación enviada');
        } else {
          this.toastService.error('Error al enviar calificación');
        }
      },
      error: (error) => {
        console.error('Error rating response:', error);
        this.toastService.error('Error al enviar calificación');
      }
    });
  }

  getConfidenceColor(confidence: number): string {
    if (confidence >= 0.8) return 'high';
    if (confidence >= 0.6) return 'medium';
    return 'low';
  }

  getConfidenceText(confidence: number): string {
    if (confidence >= 0.8) return 'Alta';
    if (confidence >= 0.6) return 'Media';
    return 'Baja';
  }

  toggleSuggestions(): void {
    this.showSuggestions = !this.showSuggestions;
  }

  toggleHistory(): void {
    this.showHistory = !this.showHistory;
  }

  toggleMetrics(): void {
    this.showMetrics = !this.showMetrics;
    if (this.showMetrics && !this.metricsData) {
      this.loadMetrics();
    }
  }

  loadMetrics(): void {
    this.assistantService.getLlmMetricsToday().subscribe({
      next: (response) => {
        if (response.success) {
          this.metricsData = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading metrics:', error);
        this.toastService.error('Error al cargar métricas');
      }
    });

    this.assistantService.getLlmCostProjection(30).subscribe({
      next: (response) => {
        if (response.success) {
          this.costProjection = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading cost projection:', error);
      }
    });
  }

  generateReport(): void {
    if (!this.reportContext.trim()) {
      this.toastService.error('Por favor ingrese el contexto del reporte');
      return;
    }

    this.generatingReport = true;
    this.assistantService.generateReport(this.reportContext).subscribe({
      next: (response) => {
        this.generatedReport = response.report;
        this.toastService.success('Reporte generado exitosamente');
      },
      error: (error) => {
        console.error('Error generating report:', error);
        this.toastService.error('Error al generar el reporte');
        this.generatedReport = 'Error al generar el reporte. Por favor intente nuevamente.';
      },
      complete: () => {
        this.generatingReport = false;
      }
    });
  }

  testConnection(): void {
    this.loading = true;
    this.assistantService.testConnection().subscribe({
      next: (response) => {
        this.toastService.success(`Test exitoso: ${response.status}`);
        console.log('Test response:', response);
      },
      error: (error) => {
        console.error('Error testing connection:', error);
        this.toastService.error('Error en la conexión con el asistente');
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  copyReport(): void {
    if (this.generatedReport) {
      navigator.clipboard.writeText(this.generatedReport).then(() => {
        this.toastService.success('Reporte copiado al portapapeles');
      }).catch(() => {
        this.toastService.error('Error al copiar el reporte');
      });
    }
  }

  downloadReport(): void {
    if (this.generatedReport) {
      const blob = new Blob([this.generatedReport], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reporte_${new Date().toISOString().split('T')[0]}.txt`;
      link.click();
      window.URL.revokeObjectURL(url);
      this.toastService.success('Reporte descargado');
    }
  }
}
