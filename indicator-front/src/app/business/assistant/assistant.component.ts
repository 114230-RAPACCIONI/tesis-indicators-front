import { Component, OnInit, inject, ElementRef, ViewChild } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AssistantService, AskRequest, AssistantResponse, ChatHistory, AssistantSuggestion, LlmUsageSummary, LlmCostProjection, ChatMessage } from '../../core/services/assistant.service';
import { LoadingService } from '../../core/services/loading.service';
import { ToastService } from '../../core/services/toast.service';
import { AuthorizationService } from '../../core/services/authorization.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { forkJoin } from 'rxjs';

interface DisplayMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  confidence?: number;
  sources?: string[];
  responseId?: number;
}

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
  private readonly authorizationService = inject(AuthorizationService);

  @ViewChild('chatArea') chatArea?: ElementRef<HTMLDivElement>;
  @ViewChild('reportContent') reportContent?: ElementRef<HTMLDivElement>;

  question: string = '';
  conversation: DisplayMessage[] = [];
  suggestions: AssistantSuggestion[] = [];
  popularQuestions: string[] = [];
  loading = false;
  loadingPopularQuestions = false;
  showSuggestions = true;
  lastResponse: AssistantResponse | null = null;

  // New features
  showMetrics = false;
  metricsData: LlmUsageSummary | null = null;
  costProjection: LlmCostProjection | null = null;
  generatingReport = false;
  reportContext: string = '';
  generatedReport: string = '';
  isAdmin = false;

  private readonly maxContextMessages = 12;

  ngOnInit(): void {
    // Verificar si el usuario es admin
    this.isAdmin = this.authorizationService.isAdmin();
    
    // Inicializar conversación vacía (sin historial)
    this.conversation = [];
    this.lastResponse = null;
    
    // Cargar datos de fallback inmediatamente para mostrar contenido de inmediato
    this.loadFallbackSuggestions();
    this.loadFallbackPopularQuestions();
    
    // Cargar sugerencias y preguntas populares en paralelo desde el servidor
    this.loadingPopularQuestions = true;
    forkJoin({
      suggestions: this.assistantService.getSuggestions(),
      popularQuestions: this.assistantService.getPopularQuestions()
    }).subscribe({
      next: (results) => {
        // Procesar sugerencias
        if (results.suggestions.success && results.suggestions.data.length > 0) {
          this.suggestions = results.suggestions.data;
        }
        
        // Procesar preguntas populares
        if (results.popularQuestions.success && results.popularQuestions.data.length > 0) {
          this.popularQuestions = results.popularQuestions.data;
        }
        this.loadingPopularQuestions = false;
      },
      error: (error) => {
        console.error('Error loading initial data:', error);
        // Mantener los datos de fallback que ya están cargados
        this.loadingPopularQuestions = false;
      }
    });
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

  formatReport(report: string | null | undefined): SafeHtml {
    if (!report) {
      return this.sanitizer.bypassSecurityTrustHtml('');
    }

    const lines = report.split('\n');
    const htmlParts: string[] = [];
    let listItems: string[] = [];
    let inCodeBlock = false;

    const flushList = () => {
      if (listItems.length > 0) {
        const listHtml = `<ul class="mb-3">${listItems.map(item => `<li>${item}</li>`).join('')}</ul>`;
        htmlParts.push(listHtml);
        listItems = [];
      }
    };

    const inlineFormat = (text: string): string => {
      if (inCodeBlock) return text;
      return text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`(.+?)`/g, '<code class="bg-light px-1 rounded">$1</code>');
    };

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      const trimmedLine = line.trim();

      // Saltar líneas vacías (pero no dentro de listas)
      if (trimmedLine === '' && listItems.length === 0) {
        continue;
      }

      // Code blocks
      if (trimmedLine.startsWith('```')) {
        inCodeBlock = !inCodeBlock;
        if (inCodeBlock) {
          flushList();
          htmlParts.push('<pre class="bg-light p-3 rounded mb-3"><code>');
        } else {
          htmlParts.push('</code></pre>');
        }
        continue;
      }

      if (inCodeBlock) {
        htmlParts[htmlParts.length - 1] += line + '\n';
        continue;
      }

      // Headers
      if (trimmedLine.startsWith('# ')) {
        flushList();
        htmlParts.push(`<h1 class="mt-4 mb-3">${inlineFormat(trimmedLine.substring(2))}</h1>`);
        continue;
      }
      if (trimmedLine.startsWith('## ')) {
        flushList();
        htmlParts.push(`<h2 class="mt-4 mb-3 text-primary">${inlineFormat(trimmedLine.substring(3))}</h2>`);
        continue;
      }
      if (trimmedLine.startsWith('### ')) {
        flushList();
        htmlParts.push(`<h3 class="mt-3 mb-2 text-secondary">${inlineFormat(trimmedLine.substring(4))}</h3>`);
        continue;
      }
      if (trimmedLine.startsWith('#### ')) {
        flushList();
        htmlParts.push(`<h4 class="mt-3 mb-2">${inlineFormat(trimmedLine.substring(5))}</h4>`);
        continue;
      }

      // Horizontal rule
      if (trimmedLine === '---' || trimmedLine === '***') {
        flushList();
        htmlParts.push('<hr class="my-4">');
        continue;
      }

      // List items
      if (/^[-*•]\s+/.test(trimmedLine)) {
        listItems.push(inlineFormat(trimmedLine.replace(/^[-*•]\s+/, '')));
        continue;
      }
      if (/^\d+\.\s+/.test(trimmedLine)) {
        listItems.push(inlineFormat(trimmedLine.replace(/^\d+\.\s+/, '')));
        continue;
      }

      // Regular paragraphs
      flushList();
      if (trimmedLine.length > 0) {
        htmlParts.push(`<p class="mb-2">${inlineFormat(trimmedLine)}</p>`);
      }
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
    const trimmedQuestion = this.question.trim();

    if (!trimmedQuestion) {
      this.toastService.error('Por favor ingrese una pregunta');
      return;
    }

    const userMessage: DisplayMessage = {
      role: 'user',
      content: trimmedQuestion,
      timestamp: new Date().toISOString()
    };

    this.conversation.push(userMessage);
    this.scrollToBottom();
    this.question = '';
    this.loading = true;

    const request: AskRequest = {
      question: trimmedQuestion,
      context: 'Sistema de indicadores hospitalarios',
      messages: this.buildContextMessages()
    };

    this.assistantService.askQuestion(request).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const data = response.data;
          this.pushAssistantMessage(data.answer, {
            confidence: data.confidence,
            sources: data.sources,
            responseId: data.id,
            timestamp: data.createdAt
          });
          this.lastResponse = data;
          this.toastService.success('Respuesta generada exitosamente');
        } else {
          const errorMessage = response.message || 'No se pudo procesar la pregunta. Intenta nuevamente.';
          this.pushAssistantMessage(errorMessage);
          this.toastService.error(errorMessage);
          this.lastResponse = null;
        }
        this.loading = false;
        this.scrollToBottom();
      },
      error: (error) => {
        console.error('Error asking question:', error);
        this.pushAssistantMessage('Lo siento, ocurrió un problema al procesar tu consulta. Por favor intenta nuevamente.');
        this.toastService.error('Error al comunicarse con el asistente');
        this.lastResponse = null;
        this.loading = false;
        this.scrollToBottom();
      }
    });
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
            this.conversation = this.transformHistoryToConversation(response.data);
            this.lastResponse = null;
            this.scrollToBottom();
          } else {
            // Fallback a historial vacío en caso de error
            this.conversation = [];
            this.lastResponse = null;
          }
        },
        error: (error) => {
          console.error('Error loading chat history:', error);
          // Fallback a historial vacío en caso de error
          this.conversation = [];
          this.lastResponse = null;
        }
      });
    } else {
      // Si no hay usuario, historial vacío
      this.conversation = [];
      this.lastResponse = null;
    }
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
            this.conversation = [];
            this.lastResponse = null;
            this.toastService.success('Historial de chat limpiado');
          } else {
            this.toastService.error('Error al limpiar el historial');
          }
        },
        error: (error) => {
          this.toastService.error('Error al limpiar el historial');
          console.error('Error clearing chat history:', error);
          // Fallback: limpiar localmente aunque falle el backend
          this.conversation = [];
          this.lastResponse = null;
        }
      });
    } else {
      // Si no hay usuario, limpiar localmente
      this.conversation = [];
      this.lastResponse = null;
      this.toastService.success('Historial de chat limpiado');
    }
  }

  rateResponse(rating: number): void {
    if (!this.lastResponse) {
      this.toastService.error('No hay respuesta para calificar');
      return;
    }

    this.assistantService.rateResponse(this.lastResponse.id, rating).subscribe({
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

  private transformHistoryToConversation(history: ChatHistory[]): DisplayMessage[] {
    const ordered = [...history].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    const result: DisplayMessage[] = [];

    ordered.forEach(item => {
      result.push({
        role: 'user',
        content: item.question,
        timestamp: item.timestamp
      });
      result.push({
        role: 'assistant',
        content: item.answer,
        timestamp: item.timestamp
      });
    });

    return result;
  }

  private buildContextMessages(): ChatMessage[] {
    const relevant = this.conversation.slice(-this.maxContextMessages);
    return relevant.map(message => ({
      role: message.role,
      content: message.content
    }));
  }

  private pushAssistantMessage(content: string, options?: { confidence?: number; sources?: string[]; responseId?: number; timestamp?: string }): void {
    const message: DisplayMessage = {
      role: 'assistant',
      content,
      timestamp: options?.timestamp ?? new Date().toISOString(),
      confidence: options?.confidence,
      sources: options?.sources,
      responseId: options?.responseId
    };

    this.conversation.push(message);
  }

  private scrollToBottom(): void {
    if (!this.chatArea) {
      return;
    }

    setTimeout(() => {
      const element = this.chatArea?.nativeElement;
      if (element) {
        element.scrollTop = element.scrollHeight;
      }
    }, 0);
  }

  toggleMetrics(): void {
    this.showMetrics = !this.showMetrics;
    // Siempre cargar métricas cuando se abre el modal
    if (this.showMetrics) {
      // Resetear datos para forzar recarga
      this.metricsData = null;
      this.costProjection = null;
      this.loadMetrics();
    }
  }

  isLatestRateableMessage(message: DisplayMessage): boolean {
    return message.responseId !== undefined && this.lastResponse?.id === message.responseId;
  }

  loadMetrics(): void {
    if (!this.isAdmin) {
      this.toastService.warning('Solo los administradores pueden ver las métricas');
      this.showMetrics = false;
      return;
    }

    this.loading = true;
    console.log('🔍 Cargando métricas... isAdmin:', this.isAdmin);

    this.assistantService.getLlmMetricsToday().subscribe({
      next: (response) => {
        console.log('📊 Respuesta de métricas:', response);
        this.loading = false;
        if (response.success) {
          this.metricsData = response.data;
          console.log('✅ Métricas cargadas:', this.metricsData);
        } else {
          console.error('❌ Error en respuesta:', response.message);
          this.toastService.error(response.message || 'Error al cargar métricas');
          this.metricsData = null;
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('❌ Error loading metrics:', error);
        console.error('Error completo:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error
        });
        if (error.status === 403 || error.status === 401) {
          this.toastService.error('No tienes permisos para ver las métricas');
          this.showMetrics = false;
        } else if (error.status === 0) {
          this.toastService.error('No se pudo conectar con el servidor');
        } else {
          this.toastService.error(`Error al cargar métricas: ${error.error?.message || error.message || 'Error desconocido'}`);
        }
        this.metricsData = null;
      }
    });

    this.assistantService.getLlmCostProjection(30).subscribe({
      next: (response) => {
        console.log('💰 Respuesta de proyección:', response);
        if (response.success) {
          this.costProjection = response.data;
        }
      },
      error: (error) => {
        console.error('❌ Error loading cost projection:', error);
        // No mostrar error para la proyección, es opcional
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
    this.toastService.info('Probando conexión con el asistente...');
    
    this.assistantService.testConnection().subscribe({
      next: (response) => {
        this.toastService.success(`Test exitoso: ${response.status}`);
        console.log('Test response:', response);
      },
      error: (error) => {
        console.error('Error testing connection:', error);
        if (error.status === 403 || error.status === 401) {
          this.toastService.error('No tienes permisos para realizar el test');
        } else if (error.status === 0) {
          this.toastService.error('No se pudo conectar con el servidor');
        } else {
          this.toastService.error(`Error en la conexión: ${error.message || 'Error desconocido'}`);
        }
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

  async downloadReport(): Promise<void> {
    if (!this.generatedReport) {
      return;
    }

    try {
      this.toastService.info('Generando PDF...');

      // Importar jsPDF dinámicamente
      const { jsPDF } = await import('jspdf');
      
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 15;
      const maxWidth = pageWidth - (margin * 2);
      let yPosition = margin;

      // Función para agregar nueva página si es necesario
      const checkPageBreak = (requiredHeight: number) => {
        if (yPosition + requiredHeight > pageHeight - margin) {
          doc.addPage();
          yPosition = margin;
          return true;
        }
        return false;
      };

      // Título del documento
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(26, 32, 44);
      doc.text('Reporte de Indicadores Hospitalarios', margin, yPosition);
      yPosition += 10;

      // Fecha de generación
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);
      doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`, margin, yPosition);
      yPosition += 8;

      // Línea separadora
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 8;

      // Procesar el contenido del reporte
      const lines = this.generatedReport.split('\n');
      doc.setFontSize(11);
      doc.setTextColor(45, 55, 72);

      for (let i = 0; i < lines.length; i++) {
        let line = lines[i].trim();
        
        if (!line) {
          yPosition += 4;
          checkPageBreak(4);
          continue;
        }

        // Títulos
        if (line.startsWith('# ')) {
          checkPageBreak(15);
          yPosition += 8;
          doc.setFontSize(16);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(26, 32, 44);
          const title = line.substring(2).replace(/\*\*/g, '');
          doc.text(title, margin, yPosition);
          yPosition += 10;
          doc.setFontSize(11);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(45, 55, 72);
          continue;
        }

        if (line.startsWith('## ')) {
          checkPageBreak(12);
          yPosition += 6;
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(44, 82, 130);
          const title = line.substring(3).replace(/\*\*/g, '');
          doc.text(title, margin, yPosition);
          yPosition += 8;
          doc.setFontSize(11);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(45, 55, 72);
          continue;
        }

        if (line.startsWith('### ')) {
          checkPageBreak(10);
          yPosition += 5;
          doc.setFontSize(12);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(74, 85, 104);
          const title = line.substring(4).replace(/\*\*/g, '');
          doc.text(title, margin, yPosition);
          yPosition += 7;
          doc.setFontSize(11);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(45, 55, 72);
          continue;
        }

        // Línea horizontal
        if (line === '---' || line === '***') {
          checkPageBreak(8);
          yPosition += 3;
          doc.setDrawColor(226, 232, 240);
          doc.line(margin, yPosition, pageWidth - margin, yPosition);
          yPosition += 6;
          continue;
        }

        // Listas
        if (line.startsWith('- ') || line.startsWith('* ') || line.match(/^\d+\.\s+/)) {
          checkPageBreak(7);
          
          // Extraer el texto sin el marcador de lista
          let listText = line.replace(/^[-*\d]+\.?\s+/, '');
          
          // Procesar markdown del texto
          listText = listText.replace(/\*\*/g, ''); // Remover negritas
          listText = listText.replace(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g, '$1'); // Remover cursivas
          listText = listText.replace(/`([^`]+)`/g, '$1'); // Remover código inline
          
          // Dividir texto si es muy largo
          const wrapped = doc.splitTextToSize(listText, maxWidth - 15);
          
          for (let j = 0; j < wrapped.length; j++) {
            if (j > 0) {
              checkPageBreak(7);
              yPosition += 5;
            }
            const bullet = j === 0 ? '• ' : '  ';
            doc.setFont('helvetica', 'normal');
            doc.text(bullet + wrapped[j], margin + 5, yPosition);
          }
          
          yPosition += 6;
          continue;
        }

        // Párrafos normales
        checkPageBreak(7);
        
        // Procesar texto removiendo markdown pero manteniendo el contenido
        let processedLine = line;
        
        // Remover markdown de código inline
        processedLine = processedLine.replace(/`([^`]+)`/g, '$1');
        
        // Procesar negritas: remover los ** pero mantener el texto
        processedLine = processedLine.replace(/\*\*/g, '');
        
        // Procesar cursivas: remover los * pero mantener el texto
        processedLine = processedLine.replace(/(?<!\*)\*(?!\*)([^*]+?)\*(?!\*)/g, '$1');
        
        // Dividir texto largo en múltiples líneas
        const wrappedText = doc.splitTextToSize(processedLine, maxWidth);
        
        for (let j = 0; j < wrappedText.length; j++) {
          if (j > 0) {
            checkPageBreak(7);
            yPosition += 5;
          }
          
          doc.setFont('helvetica', 'normal');
          doc.text(wrappedText[j], margin, yPosition);
        }
        
        yPosition += 6;
      }

      // Guardar el PDF
      const fileName = `reporte_indicadores_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      this.toastService.success('PDF descargado exitosamente');
    } catch (error) {
      console.error('Error al generar PDF:', error);
      this.toastService.error('Error al generar el PDF. Descargando como texto...');
      
      // Fallback a descarga de texto
      const blob = new Blob([this.generatedReport], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `reporte_${new Date().toISOString().split('T')[0]}.txt`;
      link.click();
      window.URL.revokeObjectURL(url);
    }
  }
}
