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
    // Cargar notificaciones inmediatamente al iniciar desde NotificationService
    this.loadNotifications();
    // Inicializar SignalR para actualizaciones en tiempo real (en segundo plano)
    this.initializeSignalR();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private async initializeSignalR(): Promise<void> {
    try {
      await this.signalRService.startConnection();
      // Suscribirse a SignalR solo para actualizaciones en tiempo real
      this.subscribeToSignalRUpdates();
    } catch (error) {
      // Error silencioso - las notificaciones ya se cargaron desde NotificationService
    }
  }

  private subscribeToSignalRUpdates(): void {
    // Suscribirse a SignalR solo para recibir nuevas notificaciones en tiempo real
    // No sobrescribir los datos cargados desde NotificationService
    const notificationsSub = this.signalRService.notifications$.subscribe(
      notifications => {
        // Solo actualizar si SignalR tiene más notificaciones que las actuales (nuevas llegaron)
        if (notifications && notifications.length > this.totalCount) {
          this.notifications = notifications.slice(0, 5);
          this.totalCount = notifications.length;
          // Recalcular contador de no leídas
          this.unreadCount = notifications.filter(n => !n.isRead).length;
        }
      }
    );

    const unreadCountSub = this.signalRService.unreadCount$.subscribe(
      count => {
        // Solo actualizar si SignalR tiene un valor válido y es mayor (nuevas notificaciones llegaron)
        if (count !== null && count !== undefined && count > this.unreadCount) {
          this.unreadCount = count;
        }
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
      // Actualizar contador
      if (this.unreadCount > 0) {
        this.unreadCount--;
      }
    } catch (error) {
      // Error silencioso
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

  private loadNotifications(): void {
    this.loading = true;
    // Cargar notificaciones y contador de no leídas
    this.notificationService.loadNotifications();
    this.notificationService.loadUnreadCount();
    
    // Suscribirse a las notificaciones del servicio
    const serviceNotificationsSub = this.notificationService.notifications$.subscribe(
      notifications => {
        this.notifications = notifications.slice(0, 5); // Mostrar solo las 5 más recientes
        this.totalCount = notifications.length;
        this.loading = false;
      }
    );

    // Suscribirse al contador de no leídas del servicio
    const serviceUnreadCountSub = this.notificationService.unreadCount$.subscribe(
      count => {
        this.unreadCount = count;
      }
    );

    this.subscriptions.push(serviceNotificationsSub, serviceUnreadCountSub);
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
