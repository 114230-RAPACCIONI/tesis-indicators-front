import { Component, OnInit, OnDestroy, Output, EventEmitter, SecurityContext } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { HelpService, HelpContent } from '../../../core/services/help.service';
import { Subject, takeUntil } from 'rxjs';
import { NgClass } from '@angular/common';
import { NotificationsComponent } from '../notifications/notifications.component';
import { AlertsComponent } from '../alerts/alerts.component';
import { DomSanitizer } from '@angular/platform-browser';
import {environment} from '../../../../environmets/environment';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  imports: [
    NgClass,
    RouterLink,
    NotificationsComponent,
    AlertsComponent
  ],
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnDestroy {
  userProfile: any = null;
  showHelp = false;
  notifications: Notification[] = [];
  notificationsCount = 0;
  helpContent: HelpContent;
  private destroy$ = new Subject<void>();
  private pollingInterval: any;

  // Evento para comunicar con el layout
  @Output() sidebarToggle = new EventEmitter<void>();

  constructor(
    private authService: AuthService,
    private router: Router,
    private notificationService: NotificationService,
    private helpService: HelpService,
    private sanitizer: DomSanitizer
  ) {
    // Inicializar el contenido de ayuda
    this.helpContent = this.helpService.getHelpContent();
  }

  ngOnInit(): void {
    this.loadUserProfile();
    this.initializeNotifications();
    this.initializeHelpContent();
    this.startNotificationPolling();

    // Escuchar cambios en el localStorage para actualizar el perfil
    window.addEventListener('storage', () => {
      this.loadUserProfile();
    });

    // También escuchar eventos personalizados para actualizar cuando se cambia la foto
    window.addEventListener('profileUpdated', () => {
      this.loadUserProfile();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.stopNotificationPolling();
    this.notificationService.disconnect();
  }

  private startNotificationPolling(): void {
    // Actualizar notificaciones cada 2 minutos (120 segundos) para reducir carga
    // SignalR ya maneja las actualizaciones en tiempo real, así que el polling es solo backup
    this.pollingInterval = setInterval(() => {
      this.notificationService.loadNotifications();
      this.notificationService.loadUnreadCount();
    }, 120000); // 120 segundos (2 minutos)
  }

  private stopNotificationPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  private loadUserProfile(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.userProfile = JSON.parse(userStr);
    }
  }

  getProfileImageUrl(): string {
    if (!this.userProfile?.profilePicturePath) {
      return '';
    }

    const imagePath = this.userProfile.profilePicturePath;

    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    const baseUrl = environment.apiUrl || environment.indicatorApiUrl.replace('/api', '');
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;

    return `${baseUrl}/${cleanPath}`;
  }

  hasProfilePicture(): boolean {
    return !!this.userProfile?.profilePicturePath && this.userProfile.profilePicturePath.trim() !== '';
  }

  private initializeNotifications(): void {
    // Cargar notificaciones iniciales
    this.notificationService.loadNotifications();
    this.notificationService.loadUnreadCount();

    // Suscribirse a cambios
    this.notificationService.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        this.notifications = notifications;
      });

    this.notificationService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => {
        this.notificationsCount = count;
      });

    // Suscribirse a nuevas notificaciones para mostrar toast
    this.notificationService.newNotification$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notification => {
        this.showNotificationToast(notification);
      });
  }

  private initializeHelpContent(): void {
    // Suscribirse a cambios de ruta para actualizar la ayuda
    this.router.events
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.helpContent = this.helpService.getHelpContent();
      });
  }

  private showNotificationToast(notification: Notification): void {
    // Crear y mostrar un toast de notificación de forma segura
    const toast = document.createElement('div');
    toast.className = `toast-notification toast-${this.escapeHtml(notification.type)}`;

    // Crear elementos de forma segura sin innerHTML
    const toastHeader = document.createElement('div');
    toastHeader.className = 'toast-header';

    const strong = document.createElement('strong');
    strong.textContent = notification.title; // textContent es seguro

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'btn-close';
    closeButton.addEventListener('click', () => toast.remove());

    const toastBody = document.createElement('div');
    toastBody.className = 'toast-body';
    toastBody.textContent = notification.message; // textContent es seguro

    toastHeader.appendChild(strong);
    toastHeader.appendChild(closeButton);
    toast.appendChild(toastHeader);
    toast.appendChild(toastBody);

    // Agregar al contenedor de toasts
    const container = document.querySelector('.toast-container');
    if (container) {
      container.appendChild(toast);

      // Remover después de 5 segundos
      setTimeout(() => {
        if (toast.parentElement) {
          toast.remove();
        }
      }, 5000);
    }
  }

  toggleHelp(): void {
    this.showHelp = !this.showHelp;
  }
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Hace unos minutos';
    } else if (diffInHours < 24) {
      return `Hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
    } else {
      return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Sanitiza HTML de forma segura para prevenir XSS
   */
  getSafeHtml(html: string): string {
    if (!html) return '';
    return this.sanitizer.sanitize(SecurityContext.HTML, html) || '';
  }

  /**
   * Escapa caracteres HTML para prevenir XSS
   */
  private escapeHtml(text: string): string {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}
