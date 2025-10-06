import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NotificationTestService, NotificationTestRequest } from '../../core/services/notification-test.service';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-notification-test',
  templateUrl: './notification-test.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class NotificationTestComponent implements OnInit {
  private readonly notificationTestService = inject(NotificationTestService);
  private readonly notificationService = inject(NotificationService);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  alertRequest: NotificationTestRequest = {
    indicatorId: 1,
    message: 'El indicador ha superado el límite establecido',
    priority: 'Normal'
  };

  targetRequest: NotificationTestRequest = {
    indicatorId: 1,
    targetValue: '95%'
  };

  newIndicatorRequest: NotificationTestRequest = {
    indicatorId: 1,
    indicatorName: 'Tasa de Mortalidad'
  };

  systemRequest: NotificationTestRequest = {
    title: 'Mantenimiento Programado',
    message: 'El sistema estará en mantenimiento el próximo domingo',
    priority: 'Normal'
  };

  reminderRequest: NotificationTestRequest = {
    title: 'Reunión de Equipo',
    message: 'Reunión programada para revisar indicadores',
    scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
  };

  notificationsCount = 0;
  unreadCount = 0;

  ngOnInit(): void {
    this.refreshCounts();
  }

  createAlert(): void {

    this.notificationTestService.createIndicatorAlert(this.alertRequest).subscribe({
      next: (response) => {

        this.toastService.success('Alerta creada exitosamente');
        this.refreshCounts();
      },
      error: (error) => {

        this.toastService.error('Error al crear alerta');
        console.error('Error al crear alerta:', error);
      }
    });
  }

  createTargetAchieved(): void {
    this.notificationTestService.createTargetAchieved(this.targetRequest).subscribe({
      next: (response) => {
        this.refreshCounts();
      },
      error: (error) => {
        console.error('Error al crear meta alcanzada:', error);
      }
    });
  }

  createTargetNotMet(): void {
    this.notificationTestService.createTargetNotMet(this.targetRequest).subscribe({
      next: (response) => {
        this.refreshCounts();
      },
      error: (error) => {
        console.error('Error al crear meta no alcanzada:', error);
      }
    });
  }

  createNewIndicator(): void {
    this.notificationTestService.createNewIndicator(this.newIndicatorRequest).subscribe({
      next: (response) => {
        this.refreshCounts();
      },
      error: (error) => {
        console.error('Error al crear nuevo indicador:', error);
      }
    });
  }

  createSystemNotification(): void {
    this.notificationTestService.createSystemNotification(this.systemRequest).subscribe({
      next: (response) => {
        this.refreshCounts();
      },
      error: (error) => {
        console.error('Error al crear notificación del sistema:', error);
      }
    });
  }

  createReminder(): void {
    this.notificationTestService.createReminder(this.reminderRequest).subscribe({
      next: (response) => {
        this.refreshCounts();
      },
      error: (error) => {
        console.error('Error al crear recordatorio:', error);
      }
    });
  }

  refreshCounts(): void {
    this.notificationService.getUnreadCount().subscribe({
      next: (count) => {
        this.unreadCount = count;
      },
      error: (error) => {
        console.error('Error al obtener contador:', error);
      }
    });

    this.notificationService.getNotifications().subscribe({
      next: (notifications) => {
        this.notificationsCount = notifications.length;
      },
      error: (error) => {
        console.error('Error al obtener notificaciones:', error);
      }
    });
  }
}
