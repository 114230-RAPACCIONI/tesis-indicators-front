import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { environment } from '../../../environmets/environment';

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
        .withUrl(`http://localhost:5125/notification-hub?access_token=${token}`)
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
      console.log('SignalR Connected');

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

  getUnreadCount(): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/unread-count`);
  }

  markAsRead(notificationIds: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/mark-as-read`, notificationIds);
  }

  deleteNotification(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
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

  markNotificationsAsRead(notificationIds: number[]) {
    this.markAsRead(notificationIds).subscribe({
      next: () => {
        // Actualizar estado local
        const currentNotifications = this.notificationsSubject.value;
        const updatedNotifications = currentNotifications.map(n =>
          notificationIds.includes(n.id) ? { ...n, isRead: true, readDate: new Date().toISOString() } : n
        );
        this.notificationsSubject.next(updatedNotifications);

        // Actualizar contador
        const currentCount = this.unreadCountSubject.value;
        const newCount = Math.max(0, currentCount - notificationIds.length);
        this.unreadCountSubject.next(newCount);
      },
      error: (error) => {
        console.error('Error marking notifications as read:', error);
      }
    });
  }

  deleteNotificationById(id: number) {
    this.deleteNotification(id).subscribe({
      next: () => {
        const currentNotifications = this.notificationsSubject.value;
        const filteredNotifications = currentNotifications.filter(n => n.id !== id);
        this.notificationsSubject.next(filteredNotifications);

        // Actualizar contador si la notificación no estaba leída
        const deletedNotification = currentNotifications.find(n => n.id === id);
        if (deletedNotification && !deletedNotification.isRead) {
          const currentCount = this.unreadCountSubject.value;
          this.unreadCountSubject.next(Math.max(0, currentCount - 1));
        }
      },
      error: (error) => {
        console.error('Error deleting notification:', error);
      }
    });
  }

  // Cleanup
  disconnect() {
    if (this.hubConnection) {
      this.hubConnection.stop();
    }
  }
}
