import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AssistantService, AskRequest, AssistantResponse, ChatHistory, AssistantSuggestion } from '../../core/services/assistant.service';
import { LoadingService } from '../../core/services/loading.service';
import { ToastService } from '../../core/services/toast.service';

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

  question: string = '';
  chatHistory: ChatHistory[] = [];
  suggestions: AssistantSuggestion[] = [];
  popularQuestions: string[] = [];
  loading = false;
  showSuggestions = true;
  showHistory = false;
  currentResponse: AssistantResponse | null = null;

  ngOnInit(): void {
    this.loadSuggestions();
    this.loadPopularQuestions();
    this.loadChatHistory();
  }

  askQuestion(): void {
    if (!this.question.trim()) {
      this.toastService.error('Por favor ingrese una pregunta');
      return;
    }

    this.loading = true;
    this.loadingService.show();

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
      },
      complete: () => {
        this.loading = false;
        this.loadingService.hide();
      }
    });
  }

  loadSuggestions(): void {
    this.assistantService.getSuggestions().subscribe({
      next: (response) => {
        if (response.success) {
          this.suggestions = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading suggestions:', error);
      }
    });
  }

  loadPopularQuestions(): void {
    this.assistantService.getPopularQuestions().subscribe({
      next: (response) => {
        if (response.success) {
          this.popularQuestions = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading popular questions:', error);
      }
    });
  }

  loadChatHistory(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) {
      this.assistantService.getChatHistory(user.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.chatHistory = response.data;
          }
        },
        error: (error) => {
          console.error('Error loading chat history:', error);
        }
      });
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
            this.toastService.success('Historial de chat limpiado');
          }
        },
        error: (error) => {
                      this.toastService.error('Error al limpiar el historial');
          console.error('Error clearing chat history:', error);
        }
      });
    }
  }

  rateResponse(responseId: number, rating: number): void {
    this.assistantService.rateResponse(responseId, rating).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Calificación enviada');
        }
      },
      error: (error) => {
        console.error('Error rating response:', error);
      }
    });
  }

  getConfidenceColor(confidence: number): string {
    if (confidence >= 0.8) return 'text-success';
    if (confidence >= 0.6) return 'text-warning';
    return 'text-danger';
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
}