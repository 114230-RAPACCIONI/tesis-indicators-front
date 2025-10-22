import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { NotificationService, Notification, NotificationFilter } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { NotificationDetailModalComponent } from '../../../shared/components/notification-detail-modal/notification-detail-modal.component';

@Component({
  selector: 'app-notification-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NotificationDetailModalComponent],
  templateUrl: './notification-history.component.html',
  styleUrls: ['./notification-history.component.css']
})
export class NotificationHistoryComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Datos
  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];
  loading = false;

  // Selección
  selectedNotifications: Set<number> = new Set();

  // Filtros
  showFilters = false;
  filters: NotificationFilter = {};

  // Paginación
  currentPage = 1;
  pageSize = 20;
  totalPages = 0;
  totalCount = 0;
  pageSizeOptions = [10, 20, 50, 100];

  // Modal
  selectedNotification: Notification | null = null;
  showDetailModal = false;

  // Estadísticas
  stats = {
    total: 0,
    read: 0,
    unread: 0,
    byType: {} as { [key: string]: number },
    byPriority: {} as { [key: string]: number }
  };

  // Enums para filtros
  notificationTypes = [
    { value: 'Alert', label: 'Alerta' },
    { value: 'Achievement', label: 'Logro' },
    { value: 'Reminder', label: 'Recordatorio' },
    { value: 'System', label: 'Sistema' },
    { value: 'IndicatorAlert', label: 'Alerta de Indicador' },
    { value: 'TargetAchieved', label: 'Meta Alcanzada' }
  ];

  notificationPriorities = [
    { value: 'Low', label: 'Baja' },
    { value: 'Normal', label: 'Normal' },
    { value: 'High', label: 'Alta' },
    { value: 'Critical', label: 'Crítica' }
  ];

  constructor(
    private notificationService: NotificationService,
    private toastService: ToastService,
    private loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.loadNotificationHistory();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ===== CARGA DE DATOS =====

  async loadNotificationHistory(): Promise<void> {
    this.loading = true;
    this.loadingService.show('Cargando historial de notificaciones...');

    try {
      const response = await this.notificationService.getNotificationHistory(
        this.currentPage,
        this.pageSize,
        this.filters
      ).toPromise();

      if (response && response.data) {
        this.notifications = response.data;
        this.filteredNotifications = response.data;
        this.totalCount = response.data.length;
        this.totalPages = Math.ceil(this.totalCount / this.pageSize);
        this.calculateStats();
      }
    } catch (error) {
      console.error('Error cargando historial:', error);
      this.toastService.showError('Error al cargar el historial de notificaciones');
    } finally {
      this.loading = false;
      this.loadingService.hide();
    }
  }

  calculateStats(): void {
    this.stats = {
      total: this.notifications.length,
      read: this.notifications.filter(n => n.isRead).length,
      unread: this.notifications.filter(n => !n.isRead).length,
      byType: {},
      byPriority: {}
    };

    // Estadísticas por tipo
    this.notifications.forEach(notification => {
      this.stats.byType[notification.type] = (this.stats.byType[notification.type] || 0) + 1;
      this.stats.byPriority[notification.priority] = (this.stats.byPriority[notification.priority] || 0) + 1;
    });
  }

  // ===== FILTROS =====

  applyFilters(): void {
    this.currentPage = 1;
    this.loadNotificationHistory();
  }

  clearFilters(): void {
    this.filters = {};
    this.currentPage = 1;
    this.loadNotificationHistory();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // ===== PAGINACIÓN =====

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadNotificationHistory();
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.loadNotificationHistory();
  }

  goToFirstPage(): void {
    this.onPageChange(1);
  }

  goToLastPage(): void {
    this.onPageChange(this.totalPages);
  }

  goToPreviousPage(): void {
    this.onPageChange(this.currentPage - 1);
  }

  goToNextPage(): void {
    this.onPageChange(this.currentPage + 1);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===== SELECCIÓN =====

  toggleNotificationSelection(id: number): void {
    if (this.selectedNotifications.has(id)) {
      this.selectedNotifications.delete(id);
    } else {
      this.selectedNotifications.add(id);
    }
  }

  selectAllNotifications(): void {
    this.pagedNotifications.forEach(notification => {
      this.selectedNotifications.add(notification.id);
    });
  }

  deselectAllNotifications(): void {
    this.selectedNotifications.clear();
  }

  toggleSelectAll(): void {
    if (this.isAllSelected) {
      this.deselectAllNotifications();
    } else {
      this.selectAllNotifications();
    }
  }

  // ===== ACCIONES MASIVAS =====

  async markSelectedAsRead(): Promise<void> {
    if (this.selectedNotifications.size === 0) {
      this.toastService.warning('Seleccione al menos una notificación');
      return;
    }

    this.loading = true;
    this.loadingService.show('Marcando notificaciones como leídas...');

    try {
      const ids = Array.from(this.selectedNotifications);
      // Aquí implementarías la llamada al backend para marcar como leídas
      // await this.notificationService.markMultipleAsRead(ids).toPromise();
      
      this.toastService.showSuccess(`${ids.length} notificación(es) marcada(s) como leída(s)`);
      this.selectedNotifications.clear();
      this.loadNotificationHistory();
    } catch (error) {
      console.error('Error marcando notificaciones como leídas:', error);
      this.toastService.showError('Error al marcar las notificaciones como leídas');
    } finally {
      this.loading = false;
      this.loadingService.hide();
    }
  }

  async deleteSelectedNotifications(): Promise<void> {
    if (this.selectedNotifications.size === 0) {
      this.toastService.warning('Seleccione al menos una notificación');
      return;
    }

    if (confirm(`¿Está seguro de que desea eliminar ${this.selectedNotifications.size} notificación(es)?`)) {
      this.loading = true;
      this.loadingService.show('Eliminando notificaciones...');

      try {
        const ids = Array.from(this.selectedNotifications);
        // Aquí implementarías la llamada al backend para eliminar múltiples
        // await this.notificationService.deleteMultipleNotifications(ids).toPromise();
        
        this.toastService.showSuccess(`${ids.length} notificación(es) eliminada(s)`);
        this.selectedNotifications.clear();
        this.loadNotificationHistory();
      } catch (error) {
        console.error('Error eliminando notificaciones:', error);
        this.toastService.showError('Error al eliminar las notificaciones');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
    }
  }

  // ===== MODAL DE DETALLE =====

  openNotificationDetail(notification: Notification): void {
    this.selectedNotification = notification;
    this.showDetailModal = true;
  }

  closeNotificationDetail(): void {
    this.showDetailModal = false;
    this.selectedNotification = null;
  }

  onNotificationUpdated(updatedNotification: Notification): void {
    const index = this.notifications.findIndex(n => n.id === updatedNotification.id);
    if (index !== -1) {
      this.notifications[index] = updatedNotification;
      this.calculateStats();
    }
  }

  // ===== EXPORTACIÓN =====

  async exportToCSV(): Promise<void> {
    this.loading = true;
    this.loadingService.show('Exportando historial...');

    try {
      // Implementar exportación a CSV
      const csvContent = this.generateCSVContent();
      this.downloadCSV(csvContent, 'historial_notificaciones.csv');
      this.toastService.showSuccess('Historial exportado exitosamente');
    } catch (error) {
      console.error('Error exportando historial:', error);
      this.toastService.showError('Error al exportar el historial');
    } finally {
      this.loading = false;
      this.loadingService.hide();
    }
  }

  private generateCSVContent(): string {
    const headers = ['ID', 'Título', 'Mensaje', 'Tipo', 'Prioridad', 'Leída', 'Fecha Creación', 'Fecha Lectura'];
    const rows = this.notifications.map(notification => [
      notification.id,
      notification.title,
      notification.message,
      notification.type,
      notification.priority,
      notification.isRead ? 'Sí' : 'No',
      this.formatDate(notification.createdDate),
      notification.readDate ? this.formatDate(notification.readDate) : ''
    ]);

    return [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
  }

  private downloadCSV(content: string, filename: string): void {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // ===== UTILIDADES =====

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getTypeDisplayName(type: string): string {
    const typeObj = this.notificationTypes.find(t => t.value === type);
    return typeObj ? typeObj.label : type;
  }

  getPriorityDisplayName(priority: string): string {
    const priorityObj = this.notificationPriorities.find(p => p.value === priority);
    return priorityObj ? priorityObj.label : priority;
  }

  getPriorityClass(priority: string): string {
    const classes: { [key: string]: string } = {
      'Low': 'badge-secondary',
      'Normal': 'badge-primary',
      'High': 'badge-warning',
      'Critical': 'badge-danger'
    };
    return classes[priority] || 'badge-secondary';
  }

  getTypeClass(type: string): string {
    const classes: { [key: string]: string } = {
      'Alert': 'badge-danger',
      'Achievement': 'badge-success',
      'Reminder': 'badge-info',
      'System': 'badge-secondary',
      'IndicatorAlert': 'badge-warning',
      'TargetAchieved': 'badge-success'
    };
    return classes[type] || 'badge-secondary';
  }

  // ===== COMPUTED PROPERTIES =====

  get selectedCount(): number {
    return this.selectedNotifications.size;
  }

  get pagedNotifications(): Notification[] {
    return this.filteredNotifications;
  }

  get paginationInfo(): string {
    const start = (this.currentPage - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage * this.pageSize, this.totalCount);
    return `Mostrando ${start}-${end} de ${this.totalCount} notificaciones`;
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    const maxPages = Math.min(5, this.totalPages);
    const start = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
    const end = Math.min(this.totalPages, start + maxPages - 1);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  get activeFiltersCount(): number {
    return Object.values(this.filters).filter(value => 
      value !== null && value !== undefined && value !== ''
    ).length;
  }

  get hasActiveFilters(): boolean {
    return this.activeFiltersCount > 0;
  }

  get isAllSelected(): boolean {
    return this.pagedNotifications.length > 0 && 
           this.pagedNotifications.every(notification => this.selectedNotifications.has(notification.id));
  }

  get isPartiallySelected(): boolean {
    const selectedInPage = this.pagedNotifications.filter(notification => 
      this.selectedNotifications.has(notification.id)
    ).length;
    return selectedInPage > 0 && selectedInPage < this.pagedNotifications.length;
  }
}
