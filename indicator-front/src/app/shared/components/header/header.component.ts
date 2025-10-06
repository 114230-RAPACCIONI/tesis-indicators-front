import { Component, OnInit, OnDestroy, Output, EventEmitter, SecurityContext } from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { HelpService, HelpContent } from '../../../core/services/help.service';
import { Subject, takeUntil } from 'rxjs';
import {NgClass, NgStyle} from '@angular/common';
import { NotificationsComponent } from '../notifications/notifications.component';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  imports: [
    NgClass,
    RouterLink,
    NotificationsComponent
  ],
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit, OnDestroy {
  userProfile: any = null;
  showHelp = false;
  notifications: Notification[] = [];
  notificationsCount = 0;
  showNotifications = false;
  isSidebarOpen = true; // Estado del sidebar
  helpContent: HelpContent;
  private destroy$ = new Subject<void>();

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
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.notificationService.disconnect();
  }

  // Método para alternar el sidebar
  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.sidebarToggle.emit();
  }

  // Método para regresar a la página anterior
  goBack(): void {
    window.history.back();
  }

  private loadUserProfile(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      this.userProfile = JSON.parse(userStr);
    }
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

  getSectionTitle(): string {
    const currentRoute = this.router.url;
    const routeMap: { [key: string]: string } = {
      '/dashboard': 'Dashboard',
      '/users': 'Usuarios',
      '/areas': 'Áreas',
      '/indicators': 'Indicadores',
      '/records': 'Registros',
      '/profile': 'Mi Perfil',
      '/config': 'Configuración'
    };

    return routeMap[currentRoute] || 'Sistema de Indicadores';
  }

  toggleHelp(): void {
    this.showHelp = !this.showHelp;
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
  }

  closeNotifications(): void {
    this.showNotifications = false;
  }

  // Método para manejar clic fuera del panel
  onNotificationsPanelClick(event: Event): void {
    event.stopPropagation();
  }

  markAsRead(notificationId: number): void {
    this.notificationService.markNotificationsAsRead([notificationId]);
  }

  deleteNotification(notificationId: number): void {
    this.notificationService.deleteNotificationById(notificationId);
  }

  markAllAsRead(): void {
    const unreadIds = this.notifications
      .filter(n => !n.isRead)
      .map(n => n.id);

    if (unreadIds.length > 0) {
      this.notificationService.markNotificationsAsRead(unreadIds);
    }
  }

  getNotificationIcon(type: string): string {
    const iconMap: { [key: string]: string } = {
      'info': 'bi-info-circle',
      'success': 'bi-check-circle',
      'warning': 'bi-exclamation-triangle',
      'error': 'bi-x-circle'
    };
    return iconMap[type] || 'bi-bell';
  }

  getNotificationColor(type: string): string {
    const colorMap: { [key: string]: string } = {
      'info': '#0d6efd',
      'success': '#198754',
      'warning': '#ffc107',
      'error': '#dc3545'
    };
    return colorMap[type] || '#6c757d';
  }

  get unreadNotificationsCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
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
  getSafeHtml(html: string): SafeHtml {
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
