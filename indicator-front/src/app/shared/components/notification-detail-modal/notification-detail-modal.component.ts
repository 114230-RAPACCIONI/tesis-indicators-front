import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationDto } from '../../../core/services/signalr.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { NotificationType, NotificationPriority } from '../../../core/interfaces/notification-preference.interface';
import { SignalRService } from '../../../core/services/signalr.service';

@Component({
  selector: 'app-notification-detail-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './notification-detail-modal.component.html',
  styleUrls: ['./notification-detail-modal.component.css']
})
export class NotificationDetailModalComponent {
  private readonly notificationService = inject(NotificationService);
  private readonly toastService = inject(ToastService);
  private readonly signalRService = inject(SignalRService);

  @Input() notification: NotificationDto | null = null;
  @Input() isVisible = false;
  @Output() close = new EventEmitter<void>();
  @Output() notificationUpdated = new EventEmitter<NotificationDto>();

  loading = false;

  // Enums para el template
  notificationTypes = NotificationType;
  notificationPriorities = NotificationPriority;

  onClose(): void {
    this.close.emit();
  }

  onBackdropClick(event: Event): void {
    if (event.target === event.currentTarget) {
      this.onClose();
    }
  }

  async markAsRead(): Promise<void> {
    if (!this.notification) return;

    this.loading = true;
    try {
      const updatedNotification = { ...this.notification, isRead: true };
      await this.signalRService.markAsRead(this.notification.id);

      setTimeout(() => {
        this.notificationUpdated.emit(updatedNotification);
        this.toastService.success('Notificación marcada como leída');
        this.loading = false;
        this.onClose();
      }, 500);
    } catch (error) {
      console.error('Error marking notification as read:', error);
      this.toastService.error('Error al marcar notificación como leída');
      this.loading = false;
    }
  }

  async deleteNotification(): Promise<void> {
    if (!this.notification) return;

    const confirmed = confirm('¿Está seguro de que desea eliminar esta notificación?');
    if (!confirmed) return;

    this.loading = true;
    try {
      await this.notificationService.deleteNotificationById(this.notification.id);
      this.toastService.success('Notificación eliminada');
      this.onClose();
    } catch (error) {
      console.error('Error deleting notification:', error);
      this.toastService.error('Error al eliminar notificación');
    } finally {
      this.loading = false;
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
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
      case 'IndicatorAlert': return 'Alerta de Indicador';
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

  getTypeIcon(type: string): string {
    switch (type) {
      case 'IndicatorAlert': return 'bi-exclamation-triangle-fill';
      case 'System': return 'bi-gear-fill';
      case 'TargetAchieved': return 'bi-check-circle-fill';
      case 'TargetNotMet': return 'bi-x-circle-fill';
      case 'NewIndicator': return 'bi-plus-circle-fill';
      case 'Reminder': return 'bi-clock-fill';
      case 'ShiftChange': return 'bi-arrow-repeat';
      case 'Maintenance': return 'bi-tools';
      default: return 'bi-bell-fill';
    }
  }

  getAdditionalData(): any {
    if (!this.notification?.additionalData) return null;
    
    try {
      return JSON.parse(this.notification.additionalData);
    } catch {
      return null;
    }
  }
}
