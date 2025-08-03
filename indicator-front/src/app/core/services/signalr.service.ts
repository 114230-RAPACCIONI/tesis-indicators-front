import { Injectable, inject } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import { AuthService } from './auth.service';

export interface NotificationDto {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;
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
export class SignalRService {
  private hubConnection?: HubConnection;
  private readonly authService = inject(AuthService);
  
  private notificationsSubject = new BehaviorSubject<NotificationDto[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);

  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  async startConnection(): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        console.warn('No token available for SignalR connection');
        return;
      }

      this.hubConnection = new HubConnectionBuilder()
        .withUrl(`${environment.apiUrl}/notification-hub?access_token=${token}`)
        .withAutomaticReconnect()
        .build();

      this.setupEventHandlers();
      
      await this.hubConnection.start();
      console.log('SignalR Connected!');

      // Suscribirse al grupo de usuario
      const user = this.authService.getUser();
      if (user) {
        await this.hubConnection.invoke('SubscribeToUser', user.id.toString());
      }
    } catch (error) {
      console.error('Error connecting to SignalR:', error);
    }
  }

  private setupEventHandlers(): void {
    if (!this.hubConnection) return;

    // Escuchar nuevas notificaciones
    this.hubConnection.on('ReceiveNotification', (notification: NotificationDto) => {
      console.log('New notification received:', notification);
      
      // Verificar si la notificación ya existe para evitar duplicados
      const currentNotifications = this.notificationsSubject.value;
      const existingNotification = currentNotifications.find(n => n.id === notification.id);
      
      if (!existingNotification) {
        this.notificationsSubject.next([notification, ...currentNotifications]);
      }
    });

    // Escuchar actualización del contador
    this.hubConnection.on('ReceiveNotificationCount', (count: number) => {
      console.log('Notification count updated:', count);
      this.unreadCountSubject.next(count);
    });
  }

  async stopConnection(): Promise<void> {
    if (this.hubConnection) {
      await this.hubConnection.stop();
      console.log('SignalR Disconnected!');
    }
  }

  // Métodos para obtener datos actuales
  getCurrentNotifications(): NotificationDto[] {
    return this.notificationsSubject.value;
  }

  getCurrentUnreadCount(): number {
    return this.unreadCountSubject.value;
  }

  // Método para marcar notificación como leída
  async markAsRead(notificationId: number): Promise<void> {
    if (this.hubConnection && this.hubConnection.state === 'Connected') {
      try {
        await this.hubConnection.invoke('MarkNotificationAsRead', notificationId);
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }
  }

  // Método para limpiar todas las notificaciones
  clearNotifications(): void {
    this.notificationsSubject.next([]);
    this.unreadCountSubject.next(0);
  }
} 