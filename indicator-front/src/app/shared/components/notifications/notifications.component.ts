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
  template: `
    <div class="dropdown">
      <button class="btn btn-light position-relative" type="button" data-bs-toggle="dropdown" aria-expanded="false">
        <i class="bi bi-bell"></i>
        @if (unreadCount > 0) {
          <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {{ unreadCount }}
          </span>
        }
      </button>
      <ul class="dropdown-menu dropdown-menu-end" style="width: 350px; max-height: 400px; overflow-y: auto;">
        <li><h6 class="dropdown-header">Notificaciones</h6></li>
        @if (notifications.length === 0) {
          <li><span class="dropdown-item-text text-muted">No hay notificaciones</span></li>
        } @else {
          @for (notification of notifications; track notification.id) {
            <li>
              <a class="dropdown-item" 
                 [class.fw-bold]="!notification.isRead"
                 (click)="markAsRead(notification.id)">
                <div class="d-flex align-items-start">
                  <div class="flex-grow-1">
                    <div class="fw-semibold">{{ notification.title }}</div>
                    <div class="small text-muted">{{ notification.message }}</div>
                    <div class="small text-muted">{{ formatDate(notification.createdDate) }}</div>
                  </div>
                  @if (!notification.isRead) {
                    <div class="ms-2">
                      <span class="badge bg-primary">Nuevo</span>
                    </div>
                  }
                </div>
              </a>
            </li>
          }
        }
        <li><hr class="dropdown-divider"></li>
        <li>
          <a class="dropdown-item text-center" routerLink="/notifications">
            Ver todas las notificaciones
          </a>
        </li>
      </ul>
    </div>
  `,
  styles: [`
    .dropdown-menu {
      border: none;
      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
    }
    
    .dropdown-item {
      cursor: pointer;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #f8f9fa;
    }
    
    .dropdown-item:hover {
      background-color: #f8f9fa;
    }
    
    .dropdown-item:last-child {
      border-bottom: none;
    }
  `]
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