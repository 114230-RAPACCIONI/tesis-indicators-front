import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject, firstValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environmets/environment';
import { NotificationType, NotificationPriority } from '../interfaces/notification-preference.interface';
import { 
  Reminder, 
  CreateReminderRequest, 
  UpdateReminderRequest, 
  ReminderResponse, 
  ReminderFilter, 
  ReminderFrequency,
  ReminderStats 
} from '../interfaces/reminder.interface';
import { 
  NotificationAnalytics, 
  AnalyticsFilter, 
  AnalyticsResponse 
} from '../interfaces/notification-analytics.interface';

export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string; // Cambiado para coincidir con el backend
  isRead: boolean;
  createdDate: string;
  readDate?: string;
  additionalData?: string;
  priority: string;
  indicatorId?: number;
  areaId?: number;
}

export interface ScheduledNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  priority: string;
  scheduledDate: string;
  targetUsers: number[];
  targetAreas: number[];
  targetIndicators: number[];
  isActive: boolean;
  createdDate: string;
  createdBy: number;
  additionalData?: string;
}

// Interfaces para filtros y respuestas
export interface NotificationFilter {
  type?: NotificationType;
  priority?: NotificationPriority;
  isRead?: boolean;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  areaId?: number;
  indicatorId?: number;
}

export interface NotificationResponse {
  success: boolean;
  message: string;
  data?: Notification[];
}

export interface ScheduledNotificationResponse {
  success: boolean;
  message: string;
  data?: ScheduledNotification[];
}

export interface NotificationCountResponse {
  success: boolean;
  message: string;
  data?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = `${environment.indicatorApiUrl}/notifications`;
  private hubConnection: any;
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private newNotificationSubject = new Subject<Notification>();

  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();
  public newNotification$ = this.newNotificationSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeSignalR();
  }

  private initializeSignalR() {
    // Cargar SignalR dinámicamente
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/microsoft-signalr/6.0.1/signalr.min.js';
    script.onload = () => {
      this.connectToHub();
    };
    document.head.appendChild(script);
  }

  private async connectToHub() {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      // @ts-ignore - SignalR está disponible globalmente
      this.hubConnection = new signalR.HubConnectionBuilder()
        .withUrl(`${environment.apiUrl}/notification-hub?access_token=${token}`, {
          accessTokenFactory: () => token || ''
        })
        .withAutomaticReconnect()
        .build();

      // Configurar handlers para recibir notificaciones
      this.hubConnection.on('ReceiveNotification', (notification: Notification) => {
        this.addNotification(notification);
        this.newNotificationSubject.next(notification);
      });

      this.hubConnection.on('ReceiveNotificationCount', (count: number) => {
        this.unreadCountSubject.next(count);
      });

      await this.hubConnection.start();
      // Suscribirse al grupo del usuario
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      if (user.id) {
        await this.hubConnection.invoke('SubscribeToUser', user.id.toString());
      }
    } catch (error) {
      console.error('Error connecting to SignalR:', error);
    }
  }

  // REST API Methods
  getNotifications(page: number = 1, pageSize: number = 10): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}?page=${page}&pageSize=${pageSize}`);
  }

  getNotificationsWithFilter(filter: NotificationFilter, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (filter.type) {
      params = params.set('type', filter.type);
    }
    if (filter.priority) {
      params = params.set('priority', filter.priority);
    }
    if (filter.isRead !== undefined) {
      params = params.set('isRead', filter.isRead.toString());
    }
    if (filter.dateFrom) {
      params = params.set('dateFrom', filter.dateFrom);
    }
    if (filter.dateTo) {
      params = params.set('dateTo', filter.dateTo);
    }
    if (filter.search) {
      params = params.set('search', filter.search);
    }
    if (filter.areaId) {
      params = params.set('areaId', filter.areaId.toString());
    }
    if (filter.indicatorId) {
      params = params.set('indicatorId', filter.indicatorId.toString());
    }

    return this.http.get<NotificationResponse>(`${this.apiUrl}`, { params });
  }

  getUnreadCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/unread-count`);
  }

  getUnreadCountWithFilter(filter: NotificationFilter): Observable<NotificationCountResponse> {
    let params = new HttpParams();

    if (filter.type) {
      params = params.set('type', filter.type);
    }
    if (filter.priority) {
      params = params.set('priority', filter.priority);
    }
    if (filter.isRead !== undefined) {
      params = params.set('isRead', filter.isRead.toString());
    }
    if (filter.dateFrom) {
      params = params.set('dateFrom', filter.dateFrom);
    }
    if (filter.dateTo) {
      params = params.set('dateTo', filter.dateTo);
    }
    if (filter.search) {
      params = params.set('search', filter.search);
    }
    if (filter.areaId) {
      params = params.set('areaId', filter.areaId.toString());
    }
    if (filter.indicatorId) {
      params = params.set('indicatorId', filter.indicatorId.toString());
    }

    return this.http.get<NotificationCountResponse>(`${this.apiUrl}/unread-count`, { params });
  }

  markAsRead(notificationIds: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/mark-as-read`, notificationIds);
  }

  markAllAsRead(): Observable<any> {
    return this.http.post(`${this.apiUrl}/mark-all-as-read`, {});
  }

  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  deleteMultipleNotifications(ids: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/delete-multiple`, { ids });
  }

  getNotificationById(id: number): Observable<NotificationResponse> {
    return this.http.get<NotificationResponse>(`${this.apiUrl}/${id}`);
  }

  getNotificationsByType(type: NotificationType, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    return this.getNotificationsWithFilter({ type }, page, pageSize);
  }

  getNotificationsByPriority(priority: NotificationPriority, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    return this.getNotificationsWithFilter({ priority }, page, pageSize);
  }

  getNotificationsByArea(areaId: number, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    return this.getNotificationsWithFilter({ areaId }, page, pageSize);
  }

  getNotificationsByIndicator(indicatorId: number, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    return this.getNotificationsWithFilter({ indicatorId }, page, pageSize);
  }

  searchNotifications(searchTerm: string, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    return this.getNotificationsWithFilter({ search: searchTerm }, page, pageSize);
  }

  // Local state management
  private addNotification(notification: Notification) {
    const currentNotifications = this.notificationsSubject.value;
    this.notificationsSubject.next([notification, ...currentNotifications]);

    if (!notification.isRead) {
      const currentCount = this.unreadCountSubject.value;
      this.unreadCountSubject.next(currentCount + 1);
    }
  }

  // Public methods for UI
  loadNotifications(page: number = 1, pageSize: number = 10) {
    this.getNotifications(page, pageSize).subscribe({
      next: (notifications) => {
        this.notificationsSubject.next(notifications);
      },
      error: (error) => {
        console.error('Error loading notifications:', error);
      }
    });
  }

  loadUnreadCount() {
    this.getUnreadCount().subscribe({
      next: (count) => {
        this.unreadCountSubject.next(count);
      },
      error: (error) => {
        console.error('Error loading unread count:', error);
      }
    });
  }

  async markNotificationsAsRead(notificationIds: number[]): Promise<void> {
    if (!notificationIds || notificationIds.length === 0) {
      return;
    }

    await firstValueFrom(
      this.markAsRead(notificationIds).pipe(
        tap(() => {
          const currentNotifications = this.notificationsSubject.value;
          const unreadMarked = currentNotifications.filter(n => notificationIds.includes(n.id) && !n.isRead).length;

          const updatedNotifications = currentNotifications.map(n =>
            notificationIds.includes(n.id)
              ? { ...n, isRead: true, readDate: new Date().toISOString() }
              : n
          );

          this.notificationsSubject.next(updatedNotifications);

          if (unreadMarked > 0) {
            const currentCount = this.unreadCountSubject.value;
            this.unreadCountSubject.next(Math.max(0, currentCount - unreadMarked));
          }
        })
      )
    );
  }

  async deleteNotificationById(id: number): Promise<void> {
    await firstValueFrom(
      this.deleteNotification(id).pipe(
        tap(() => {
          const currentNotifications = this.notificationsSubject.value;
          const deletedNotification = currentNotifications.find(n => n.id === id);
          const filteredNotifications = currentNotifications.filter(n => n.id !== id);

          this.notificationsSubject.next(filteredNotifications);

          if (deletedNotification && !deletedNotification.isRead) {
            const currentCount = this.unreadCountSubject.value;
            this.unreadCountSubject.next(Math.max(0, currentCount - 1));
          }
        })
      )
    );
  }

  // Métodos adicionales para gestión avanzada
  async markAllAsReadForUser(): Promise<void> {
    await firstValueFrom(
      this.markAllAsRead().pipe(
        tap(() => {
          const currentNotifications = this.notificationsSubject.value;
          const updatedNotifications = currentNotifications.map(n => ({
            ...n,
            isRead: true,
            readDate: new Date().toISOString()
          }));

          this.notificationsSubject.next(updatedNotifications);
          this.unreadCountSubject.next(0);
        })
      )
    );
  }

  async deleteMultipleNotificationsByIds(ids: number[]): Promise<void> {
    if (!ids || ids.length === 0) {
      return;
    }

    await firstValueFrom(
      this.deleteMultipleNotifications(ids).pipe(
        tap(() => {
          const currentNotifications = this.notificationsSubject.value;
          const deletedUnreadCount = currentNotifications.filter(n =>
            ids.includes(n.id) && !n.isRead
          ).length;

          const filteredNotifications = currentNotifications.filter(n => !ids.includes(n.id));
          this.notificationsSubject.next(filteredNotifications);

          if (deletedUnreadCount > 0) {
            const currentCount = this.unreadCountSubject.value;
            this.unreadCountSubject.next(Math.max(0, currentCount - deletedUnreadCount));
          }
        })
      )
    );
  }

  // Métodos para obtener estadísticas
  getNotificationStats(): Observable<{ total: number; unread: number; byType: { [key: string]: number }; byPriority: { [key: string]: number } }> {
    return new Observable(observer => {
      const currentNotifications = this.notificationsSubject.value;
      const unreadCount = currentNotifications.filter(n => !n.isRead).length;
      
      const byType = currentNotifications.reduce((acc, n) => {
        acc[n.type] = (acc[n.type] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });

      const byPriority = currentNotifications.reduce((acc, n) => {
        acc[n.priority] = (acc[n.priority] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number });

      observer.next({
        total: currentNotifications.length,
        unread: unreadCount,
        byType,
        byPriority
      });
      observer.complete();
    });
  }

  // Método para limpiar notificaciones antiguas
  clearOldNotifications(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    const currentNotifications = this.notificationsSubject.value;
    const filteredNotifications = currentNotifications.filter(n => 
      new Date(n.createdDate) > cutoffDate
    );
    
    this.notificationsSubject.next(filteredNotifications);
    
    // Actualizar contador
    const removedUnreadCount = currentNotifications.filter(n => 
      new Date(n.createdDate) <= cutoffDate && !n.isRead
    ).length;
    
    const currentCount = this.unreadCountSubject.value;
    this.unreadCountSubject.next(Math.max(0, currentCount - removedUnreadCount));
  }

  // Método para obtener notificaciones por rango de fechas
  getNotificationsByDateRange(startDate: string, endDate: string, page: number = 1, pageSize: number = 10): Observable<NotificationResponse> {
    return this.getNotificationsWithFilter({ dateFrom: startDate, dateTo: endDate }, page, pageSize);
  }

  // Método para exportar notificaciones
  exportNotifications(format: 'json' | 'csv' = 'json'): Observable<Blob> {
    const params = new HttpParams().set('format', format);
    return this.http.get(`${this.apiUrl}/export`, { 
      params, 
      responseType: 'blob' 
    });
  }

  // ===== MÉTODOS PARA NOTIFICACIONES PROGRAMADAS =====

  // Obtener notificaciones programadas
  getScheduledNotifications(): Observable<ScheduledNotificationResponse> {
    return this.http.get<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled`);
  }

  // Crear notificación programada
  createScheduledNotification(notification: any): Observable<ScheduledNotificationResponse> {
    return this.http.post<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled`, notification);
  }

  // Actualizar notificación programada
  updateScheduledNotification(id: number, notification: any): Observable<ScheduledNotificationResponse> {
    return this.http.put<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled/${id}`, notification);
  }

  // Eliminar notificación programada
  deleteScheduledNotification(id: number): Observable<ScheduledNotificationResponse> {
    return this.http.delete<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled/${id}`);
  }

  // Eliminar múltiples notificaciones programadas
  deleteMultipleScheduledNotifications(ids: number[]): Observable<ScheduledNotificationResponse> {
    return this.http.post<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled/delete-multiple`, { ids });
  }

  // Activar notificación programada
  activateScheduledNotification(id: number): Observable<ScheduledNotificationResponse> {
    return this.http.post<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled/${id}/activate`, {});
  }

  // Desactivar notificación programada
  deactivateScheduledNotification(id: number): Observable<ScheduledNotificationResponse> {
    return this.http.post<ScheduledNotificationResponse>(`${this.apiUrl}/scheduled/${id}/deactivate`, {});
  }

  // ===== MÉTODOS PARA RECORDATORIOS =====

  // Obtener recordatorios con filtros y paginación
  getReminders(page: number = 1, pageSize: number = 10, filters?: ReminderFilter): Observable<ReminderResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof ReminderFilter] !== null && 
            filters[key as keyof ReminderFilter] !== undefined && 
            filters[key as keyof ReminderFilter] !== '') {
          params = params.set(key, filters[key as keyof ReminderFilter]!.toString());
        }
      });
    }

    return this.http.get<ReminderResponse>(`${this.apiUrl}/reminders`, { params });
  }

  // Obtener recordatorio por ID
  getReminderById(id: number): Observable<Reminder> {
    return this.http.get<Reminder>(`${this.apiUrl}/reminders/${id}`);
  }

  // Crear recordatorio
  createReminder(reminder: CreateReminderRequest): Observable<Reminder> {
    return this.http.post<Reminder>(`${this.apiUrl}/reminders`, reminder);
  }

  // Actualizar recordatorio
  updateReminder(id: number, reminder: UpdateReminderRequest): Observable<Reminder> {
    return this.http.put<Reminder>(`${this.apiUrl}/reminders/${id}`, reminder);
  }

  // Eliminar recordatorio
  deleteReminder(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/reminders/${id}`);
  }

  // Eliminar múltiples recordatorios
  deleteMultipleReminders(ids: number[]): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/reminders/delete-multiple`, { ids });
  }

  // Activar recordatorio
  activateReminder(id: number): Observable<Reminder> {
    return this.http.post<Reminder>(`${this.apiUrl}/reminders/${id}/activate`, {});
  }

  // Desactivar recordatorio
  deactivateReminder(id: number): Observable<Reminder> {
    return this.http.post<Reminder>(`${this.apiUrl}/reminders/${id}/deactivate`, {});
  }

  // Marcar recordatorio como completado
  completeReminder(id: number): Observable<Reminder> {
    return this.http.post<Reminder>(`${this.apiUrl}/reminders/${id}/complete`, {});
  }

  // Obtener estadísticas de recordatorios
  getReminderStats(): Observable<ReminderStats> {
    return this.http.get<ReminderStats>(`${this.apiUrl}/reminders/stats`);
  }

  // Crear recordatorio usando el endpoint de test (temporal)
  createTestReminder(reminder: CreateReminderRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/test/reminder`, reminder);
  }

  // ===== MÉTODOS PARA HISTORIAL =====

  // Obtener historial de notificaciones
  getNotificationHistory(page: number = 1, pageSize: number = 10, filters?: any): Observable<NotificationResponse> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key] !== null && filters[key] !== undefined && filters[key] !== '') {
          params = params.set(key, filters[key].toString());
        }
      });
    }

    return this.http.get<NotificationResponse>(`${this.apiUrl}/history`, { params });
  }

  // ===== MÉTODOS PARA ANALYTICS =====

  // Obtener analytics de notificaciones
  getNotificationAnalytics(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics`, { params });
  }

  // Obtener analytics por tipo de notificación
  getAnalyticsByType(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/by-type`, { params });
  }

  // Obtener analytics por prioridad
  getAnalyticsByPriority(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/by-priority`, { params });
  }

  // Obtener analytics por fecha
  getAnalyticsByDate(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/by-date`, { params });
  }

  // Obtener analytics por usuario
  getAnalyticsByUser(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/by-user`, { params });
  }

  // Obtener analytics por área
  getAnalyticsByArea(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/by-area`, { params });
  }

  // Obtener métricas de engagement
  getEngagementMetrics(filters?: AnalyticsFilter): Observable<AnalyticsResponse> {
    let params = new HttpParams();
    
    if (filters) {
      Object.keys(filters).forEach(key => {
        if (filters[key as keyof AnalyticsFilter] !== null && 
            filters[key as keyof AnalyticsFilter] !== undefined && 
            filters[key as keyof AnalyticsFilter] !== '') {
          params = params.set(key, filters[key as keyof AnalyticsFilter]!.toString());
        }
      });
    }

    return this.http.get<AnalyticsResponse>(`${this.apiUrl}/analytics/engagement`, { params });
  }

  // Cleanup
  disconnect() {
    if (this.hubConnection) {
      this.hubConnection.stop();
    }
  }
}
