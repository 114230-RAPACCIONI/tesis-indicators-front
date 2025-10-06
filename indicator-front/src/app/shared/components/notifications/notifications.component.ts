import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { SignalRService, NotificationDto } from '../../../core/services/signalr.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit, OnDestroy {
  private readonly signalRService = inject(SignalRService);
  private readonly toastService = inject(ToastService);

  notifications: NotificationDto[] = [];
  unreadCount = 0;
  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.initializeSignalR();
    this.subscribeToNotifications();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private async initializeSignalR(): Promise<void> {
    try {
      await this.signalRService.startConnection();
    } catch (error) {
      console.error('Error initializing SignalR:', error);
      this.toastService.error('Error al conectar con las notificaciones');
    }
  }

  private subscribeToNotifications(): void {
    // Suscribirse a las notificaciones
    const notificationsSub = this.signalRService.notifications$.subscribe(
      notifications => {
        this.notifications = notifications;
      }
    );

    // Suscribirse al contador de no leídas
    const unreadCountSub = this.signalRService.unreadCount$.subscribe(
      count => {
        this.unreadCount = count;
      }
    );

    this.subscriptions.push(notificationsSub, unreadCountSub);
  }

  async markAsRead(notificationId: number): Promise<void> {
    try {
      await this.signalRService.markAsRead(notificationId);
      // Actualizar la notificación localmente
      this.notifications = this.notifications.map(n =>
        n.id === notificationId ? { ...n, isRead: true } : n
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 1) {
      return 'Hace unos minutos';
    } else if (diffInHours < 24) {
      return `Hace ${Math.floor(diffInHours)} horas`;
    } else {
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }
}
