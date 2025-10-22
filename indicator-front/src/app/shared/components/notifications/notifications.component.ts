import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { SignalRService, NotificationDto } from '../../../core/services/signalr.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { NotificationType, NotificationPriority } from '../../../core/interfaces/notification-preference.interface';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit, OnDestroy {
  private readonly signalRService = inject(SignalRService);
  private readonly notificationService = inject(NotificationService);
  private readonly toastService = inject(ToastService);

  notifications: NotificationDto[] = [];
  unreadCount = 0;
  totalCount = 0;
  loading = false;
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
        this.notifications = notifications.slice(0, 5); // Mostrar solo las 5 más recientes
        this.totalCount = notifications.length;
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

  // Métodos adicionales para mejorar la funcionalidad
  markAllAsRead(): void {
    if (this.unreadCount === 0) {
      this.toastService.warning('No hay notificaciones sin leer');
      return;
    }

    this.notificationService.markAllAsReadForUser();
    this.toastService.success('Todas las notificaciones marcadas como leídas');
  }

  deleteNotification(id: number): void {
    if (confirm('¿Está seguro de que desea eliminar esta notificación?')) {
      this.notificationService.deleteNotificationById(id);
      this.toastService.success('Notificación eliminada');
    }
  }

  getPriorityClass(priority: string): string {
    switch (priority) {
      case 'Urgent': return 'badge-danger';
      case 'High': return 'badge-warning';
      case 'Normal': return 'badge-info';
      case 'Low': return 'badge-secondary';
      default: return 'badge-secondary';
    }
  }

  getTypeClass(type: string): string {
    switch (type) {
      case 'IndicatorAlert': return 'text-danger';
      case 'System': return 'text-warning';
      case 'TargetAchieved': return 'text-success';
      case 'TargetNotMet': return 'text-danger';
      case 'NewIndicator': return 'text-info';
      case 'Reminder': return 'text-primary';
      default: return 'text-muted';
    }
  }

  getTypeDisplayName(type: string): string {
    switch (type) {
      case 'IndicatorAlert': return 'Alerta';
      case 'System': return 'Sistema';
      case 'TargetAchieved': return 'Meta Alcanzada';
      case 'TargetNotMet': return 'Meta No Alcanzada';
      case 'NewIndicator': return 'Nuevo Indicador';
      case 'Reminder': return 'Recordatorio';
      case 'ShiftChange': return 'Cambio de Turno';
      case 'Maintenance': return 'Mantenimiento';
      default: return type;
    }
  }

  getPriorityDisplayName(priority: string): string {
    switch (priority) {
      case 'Urgent': return 'Urgente';
      case 'High': return 'Alta';
      case 'Normal': return 'Normal';
      case 'Low': return 'Baja';
      default: return priority;
    }
  }

  refreshNotifications(): void {
    this.loading = true;
    this.notificationService.loadNotifications();
    this.notificationService.loadUnreadCount();
    setTimeout(() => {
      this.loading = false;
    }, 1000);
  }
}
