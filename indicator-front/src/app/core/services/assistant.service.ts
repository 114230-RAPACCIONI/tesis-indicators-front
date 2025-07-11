import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {AskRequest, ReportRequest} from '../models/assistant.model';
import {ApiResponse} from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AssistantService {

  private apiUrl = `${environment.indicatorApiUrl}/assistant`;
  private readonly http = inject(HttpClient);

  ask(question: string): Observable<ApiResponse<{ answer: string }>> {
    const body: AskRequest = { question };
    return this.http.post<ApiResponse<{ answer: string }>>(`${this.apiUrl}/ask`, body);
  }

  generateReport(context: string): Observable<ApiResponse<{ report: string }>> {
    const body: ReportRequest = { context };
    return this.http.post<ApiResponse<{ report: string }>>(`${this.apiUrl}/report`, body);
  }

  testConnection(): Observable<ApiResponse<{ status: string, response: string, timestamp: string }>> {
    return this.http.get<ApiResponse<{ status: string, response: string, timestamp: string }>>(`${this.apiUrl}/test`);
  }
}
