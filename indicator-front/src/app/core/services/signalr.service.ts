import { Injectable, inject } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';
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
      console.log('✅ SignalR connected successfully');

      // Suscribirse al grupo de usuario
      const user = this.authService.getUser();
      if (user) {
        await this.hubConnection.invoke('SubscribeToUser', user.id.toString());
        
        // Cargar notificaciones iniciales desde el backend
        await this.loadInitialNotifications();
      }
    } catch (error) {
      console.error('Error connecting to SignalR:', error);
    }
  }

  /**
   * Cargar notificaciones iniciales desde el backend
   */
  private async loadInitialNotifications(): Promise<void> {
    try {
      const response = await fetch(`${environment.indicatorApiUrl}/notifications?page=1&pageSize=10`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const notifications: NotificationDto[] = await response.json();
        this.notificationsSubject.next(notifications);
        
        // Actualizar contador de no leídas
        const unreadCount = notifications.filter(n => !n.isRead).length;
        this.unreadCountSubject.next(unreadCount);
        
        console.log(`📬 Cargadas ${notifications.length} notificaciones (${unreadCount} no leídas)`);
      }
    } catch (error) {
      console.error('Error loading initial notifications:', error);
    }
  }

  private setupEventHandlers(): void {
    if (!this.hubConnection) return;

    // Escuchar nuevas notificaciones
    this.hubConnection.on('ReceiveNotification', (notification: NotificationDto) => {

      // Verificar si la notificación ya existe para evitar duplicados
      const currentNotifications = this.notificationsSubject.value;
      const existingNotification = currentNotifications.find(n => n.id === notification.id);

      if (!existingNotification) {
        this.notificationsSubject.next([notification, ...currentNotifications]);
      }
    });

    // Escuchar actualización del contador
    this.hubConnection.on('ReceiveNotificationCount', (count: number) => {
      this.unreadCountSubject.next(count);
    });
  }

  async stopConnection(): Promise<void> {
    if (this.hubConnection) {
      await this.hubConnection.stop();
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
