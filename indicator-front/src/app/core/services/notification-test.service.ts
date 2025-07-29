import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';

export interface NotificationTestRequest {
  indicatorId?: number;
  message?: string;
  title?: string;
  targetValue?: string;
  indicatorName?: string;
  priority?: 'Low' | 'Normal' | 'High' | 'Urgent';
  scheduledDate?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationTestService {
  private apiUrl = `${environment.indicatorApiUrl}/notification-test`;

  constructor(private http: HttpClient) {}

  createIndicatorAlert(request: NotificationTestRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/indicator-alert`, request);
  }

  createTargetAchieved(request: NotificationTestRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/target-achieved`, request);
  }

  createTargetNotMet(request: NotificationTestRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/target-not-met`, request);
  }

  createNewIndicator(request: NotificationTestRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/new-indicator`, request);
  }

  createSystemNotification(request: NotificationTestRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/system`, request);
  }

  createReminder(request: NotificationTestRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/reminder`, request);
  }
} 