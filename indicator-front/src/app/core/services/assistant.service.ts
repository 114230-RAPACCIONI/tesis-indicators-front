import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AskRequest {
  question: string;
  context?: string;
  userId?: number;
  messages?: ChatMessage[];
}

export interface AssistantResponse {
  id: number;
  question: string;
  answer: string;
  confidence: number;
  sources?: string[];
  createdAt: string;
  userId: number;
}

export interface ChatHistory {
  id: number;
  question: string;
  answer: string;
  timestamp: string;
  userId: number;
}

export interface AssistantSuggestion {
  id: number;
  title: string;
  description: string;
  category: string;
  relevance: number;
}

export interface ReportRequest {
  context: string;
}

export interface ReportResponse {
  report: string;
}

export interface TestConnectionResponse {
  status: string;
  response: string;
  timestamp: string;
}

export interface LlmUsageSummary {
  date: string;
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  cachedRequests: number;
  totalCost: number;
  cachedCost: number;
  nonCachedCost: number;
  requestsByEndpoint: { [key: string]: number };
  costByEndpoint: { [key: string]: number };
}

export interface LlmCostProjection {
  projectionDays: number;
  projectedCost: number;
  averageDailyCost: number;
  averageDailyTokens: number;
  averageDailyRequests: number;
  cacheHitRate: number;
  projectedCostByEndpoint: { [key: string]: number };
}

interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  statusCode: number;
}

@Injectable({
  providedIn: 'root'
})
export class AssistantService {
  private baseUrl = environment.indicatorApiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  askQuestion(request: AskRequest): Observable<ApiResponse<AssistantResponse>> {
    return this.http.post<ApiResponse<AssistantResponse>>(`${this.baseUrl}/assistant/ask`, request, {
      headers: this.getHeaders()
    });
  }

  getChatHistory(userId: number, page: number = 1, pageSize: number = 20): Observable<ApiResponse<ChatHistory[]>> {
    return this.http.get<ApiResponse<ChatHistory[]>>(
      `${this.baseUrl}/assistant/chat-history?userId=${userId}&page=${page}&pageSize=${pageSize}`,
      { headers: this.getHeaders() }
    );
  }

  getSuggestions(category?: string): Observable<ApiResponse<AssistantSuggestion[]>> {
    let params: any = {};
    if (category) {
      params.category = category;
    }
    return this.http.get<ApiResponse<AssistantSuggestion[]>>(`${this.baseUrl}/assistant/suggestions`, {
      headers: this.getHeaders(),
      params: params
    });
  }

  clearChatHistory(userId: number): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`${this.baseUrl}/assistant/chat-history/${userId}`, {
      headers: this.getHeaders()
    });
  }

  getPopularQuestions(): Observable<ApiResponse<string[]>> {
    return this.http.get<ApiResponse<string[]>>(`${this.baseUrl}/assistant/popular-questions`, {
      headers: this.getHeaders()
    });
  }

  rateResponse(responseId: number, rating: number): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(
      `${this.baseUrl}/assistant/rate-response`,
      { responseId, rating },
      { headers: this.getHeaders() }
    );
  }

  generateReport(context: string): Observable<ReportResponse> {
    return this.http.post<ReportResponse>(
      `${this.baseUrl}/assistant/report`,
      { context },
      { headers: this.getHeaders() }
    );
  }

  testConnection(): Observable<TestConnectionResponse> {
    return this.http.get<TestConnectionResponse>(`${this.baseUrl}/assistant/test`, {
      headers: this.getHeaders()
    });
  }

  // Métricas del proveedor LLM
  getLlmMetricsSummary(): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.baseUrl}/LlmMetrics/summary`, {
      headers: this.getHeaders()
    });
  }

  getLlmMetricsToday(): Observable<ApiResponse<LlmUsageSummary>> {
    return this.http.get<ApiResponse<LlmUsageSummary>>(`${this.baseUrl}/LlmMetrics/today`, {
      headers: this.getHeaders()
    });
  }

  getLlmMetricsDaily(date: string): Observable<ApiResponse<LlmUsageSummary>> {
    return this.http.get<ApiResponse<LlmUsageSummary>>(`${this.baseUrl}/LlmMetrics/daily/${date}`, {
      headers: this.getHeaders()
    });
  }

  getLlmCostProjection(days: number = 30): Observable<ApiResponse<LlmCostProjection>> {
    return this.http.get<ApiResponse<LlmCostProjection>>(`${this.baseUrl}/LlmMetrics/costs/projection?days=${days}`, {
      headers: this.getHeaders()
    });
  }
}
