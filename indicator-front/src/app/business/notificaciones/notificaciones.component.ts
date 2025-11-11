import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { SignalRService, NotificationDto } from '../../core/services/signalr.service';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';
import { NotificationType, NotificationPriority } from '../../core/interfaces/notification-preference.interface';
import { NotificationDetailModalComponent } from '../../shared/components/notification-detail-modal/notification-detail-modal.component';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [CommonModule, FormsModule, NotificationDetailModalComponent],
  templateUrl: './notificaciones.component.html',
  styleUrls: ['./notificaciones.component.css']
})
export class NotificacionesComponent implements OnInit, OnDestroy {
  private readonly signalRService = inject(SignalRService);
  private readonly notificationService = inject(NotificationService);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  // Datos
  notifications: NotificationDto[] = [];
  filteredNotifications: NotificationDto[] = [];
  unreadCount = 0;
  totalCount = 0;

  // Paginación
  currentPage = 1;
  pageSize = 50;
  totalPages = 0;
  pageSizeOptions = [10, 20, 50, 100];

  // Filtros
  filters = {
    type: '',
    priority: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    search: '',
    area: '',
    indicator: ''
  };

  // Estados
  loading = false;
  selectedNotifications: number[] = [];
  showFilters = false;
  
  // Modal de detalle
  selectedNotification: NotificationDto | null = null;
  showDetailModal = false;

  // Enums para el template
  notificationTypes = NotificationType;
  notificationPriorities = NotificationPriority;

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.initializeSignalR();
    this.subscribeToNotifications();
    this.loadNotifications();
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
        this.applyFilters();
        this.updateCounts();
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

  loadNotifications(): void {
    this.loading = true;
    this.loadingService.show();

    this.notificationService.getNotifications(this.currentPage, this.pageSize)
      .subscribe({
        next: (notifications) => {
          this.notifications = notifications;
          this.applyFilters();
          this.updateCounts();
          this.loading = false;
          this.loadingService.hide();
        },
        error: (error) => {
          console.error('Error loading notifications:', error);
          this.toastService.error('Error al cargar notificaciones');
          this.loading = false;
          this.loadingService.hide();
        }
      });
  }

  private applyFilters(): void {
    let filtered = [...this.notifications];

    // Filtro por tipo
    if (this.filters.type) {
      filtered = filtered.filter(n => n.type === this.filters.type);
    }

    // Filtro por prioridad
    if (this.filters.priority) {
      filtered = filtered.filter(n => n.priority === this.filters.priority);
    }

    // Filtro por estado
    if (this.filters.status === 'read') {
      filtered = filtered.filter(n => n.isRead);
    } else if (this.filters.status === 'unread') {
      filtered = filtered.filter(n => !n.isRead);
    }

    // Filtro por fecha
    if (this.filters.dateFrom) {
      const fromDate = new Date(this.filters.dateFrom);
      filtered = filtered.filter(n => new Date(n.createdDate) >= fromDate);
    }

    if (this.filters.dateTo) {
      const toDate = new Date(this.filters.dateTo);
      toDate.setHours(23, 59, 59, 999); // Incluir todo el día
      filtered = filtered.filter(n => new Date(n.createdDate) <= toDate);
    }

    // Filtro por área
    if (this.filters.area) {
      filtered = filtered.filter(n => 
        n.areaId && n.areaId.toString() === this.filters.area
      );
    }

    // Filtro por indicador
    if (this.filters.indicator) {
      filtered = filtered.filter(n => 
        n.indicatorId && n.indicatorId.toString() === this.filters.indicator
      );
    }

    // Filtro por búsqueda (mejorado)
    if (this.filters.search) {
      const searchTerm = this.filters.search.toLowerCase();
      filtered = filtered.filter(n => 
        n.title.toLowerCase().includes(searchTerm) ||
        n.message.toLowerCase().includes(searchTerm) ||
        n.type.toLowerCase().includes(searchTerm) ||
        n.priority.toLowerCase().includes(searchTerm)
      );
    }

    this.filteredNotifications = filtered;
    this.calculatePagination();
  }

  private calculatePagination(): void {
    this.totalCount = this.filteredNotifications.length;
    this.totalPages = Math.ceil(this.totalCount / this.pageSize);
    
    // Asegurar que la página actual no exceda el total de páginas
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    }
  }

  // Métodos mejorados de paginación
  getPagedNotifications(): NotificationDto[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredNotifications.slice(startIndex, endIndex);
  }

  getPaginationInfo(): string {
    const startIndex = (this.currentPage - 1) * this.pageSize + 1;
    const endIndex = Math.min(this.currentPage * this.pageSize, this.totalCount);
    return `Mostrando ${startIndex} - ${endIndex} de ${this.totalCount} notificaciones`;
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  private updateCounts(): void {
    this.unreadCount = this.notifications.filter(n => !n.isRead).length;
    this.totalCount = this.notifications.length;
  }

  // Métodos públicos
  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.scrollToTop();
    }
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.calculatePagination();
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

  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  applyFiltersToNotifications(): void {
    this.currentPage = 1;
    this.applyFilters();
  }

  clearFilters(): void {
    this.filters = {
      type: '',
      priority: '',
      status: '',
      dateFrom: '',
      dateTo: '',
      search: '',
      area: '',
      indicator: ''
    };
    this.applyFiltersToNotifications();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  async markAsRead(notificationId: number): Promise<void> {
    try {
      await this.signalRService.markAsRead(notificationId);

      let wasUnread = false;
      this.notifications = this.notifications.map(notification => {
        if (notification.id === notificationId) {
          if (!notification.isRead) {
            wasUnread = true;
          }
          return { ...notification, isRead: true, readDate: new Date().toISOString() };
        }
        return notification;
      });

      if (wasUnread) {
        this.selectedNotifications = this.selectedNotifications.filter(id => id !== notificationId);
        this.applyFilters();
        this.updateCounts();
      }

      this.toastService.success('Notificación marcada como leída');
    } catch (error) {
      console.error('Error marking notification as read:', error);
      this.toastService.error('Error al marcar notificación como leída');
    }
  }

  async markMultipleAsRead(): Promise<void> {
    if (this.selectedNotifications.length === 0) {
      this.toastService.warning('Seleccione al menos una notificación');
      return;
    }

    const count = this.selectedNotifications.length;
    this.loading = true;

    try {
      // Marcar como leídas usando el servicio
      await this.notificationService.markNotificationsAsRead(this.selectedNotifications);
      
      // Actualizar el estado local
      this.notifications = this.notifications.map(n => 
        this.selectedNotifications.includes(n.id) ? { ...n, isRead: true } : n
      );
      
      // Limpiar selección
      this.selectedNotifications = [];
      
      // Actualizar filtros y contadores
      this.applyFilters();
      this.updateCounts();
      
      this.toastService.success(`${count} notificaciones marcadas como leídas`);
    } catch (error) {
      console.error('Error marking notifications as read:', error);
      this.toastService.error('Error al marcar notificaciones como leídas');
    } finally {
      this.loading = false;
    }
  }

  deleteNotification(id: number): void {
    if (confirm('¿Está seguro de que desea eliminar esta notificación?')) {
      this.notificationService.deleteNotificationById(id);
      this.toastService.success('Notificación eliminada');
    }
  }

  async deleteSelectedNotifications(): Promise<void> {
    if (this.selectedNotifications.length === 0) {
      this.toastService.warning('Seleccione al menos una notificación');
      return;
    }

    const count = this.selectedNotifications.length;
    const confirmed = confirm(`¿Está seguro de que desea eliminar ${count} notificaciones?`);
    
    if (!confirmed) {
      return;
    }

    this.loading = true;

    try {
      // Eliminar notificaciones usando el servicio
      await this.notificationService.deleteMultipleNotifications(this.selectedNotifications);
      
      // Actualizar el estado local
      this.notifications = this.notifications.filter(n => 
        !this.selectedNotifications.includes(n.id)
      );
      
      // Limpiar selección
      this.selectedNotifications = [];
      
      // Actualizar filtros y contadores
      this.applyFilters();
      this.updateCounts();
      
      this.toastService.success(`${count} notificaciones eliminadas`);
    } catch (error) {
      console.error('Error deleting notifications:', error);
      this.toastService.error('Error al eliminar notificaciones');
    } finally {
      this.loading = false;
    }
  }

  toggleNotificationSelection(notificationId: number): void {
    const index = this.selectedNotifications.indexOf(notificationId);
    if (index > -1) {
      this.selectedNotifications.splice(index, 1);
    } else {
      this.selectedNotifications.push(notificationId);
    }
  }

  selectAllNotifications(): void {
    this.selectedNotifications = this.getPagedNotifications().map(n => n.id);
  }

  selectAllFilteredNotifications(): void {
    this.selectedNotifications = this.filteredNotifications.map(n => n.id);
  }

  deselectAllNotifications(): void {
    this.selectedNotifications = [];
  }

  // Métodos adicionales para acciones masivas
  async markAllAsRead(): Promise<void> {
    const unreadNotifications = this.filteredNotifications.filter(n => !n.isRead);
    
    if (unreadNotifications.length === 0) {
      this.toastService.warning('No hay notificaciones sin leer');
      return;
    }

    const confirmed = confirm(`¿Está seguro de que desea marcar todas las ${unreadNotifications.length} notificaciones como leídas?`);
    
    if (!confirmed) {
      return;
    }

    this.loading = true;

    try {
      const unreadIds = unreadNotifications.map(n => n.id);
      
      // Marcar todas como leídas usando el servicio
      await this.notificationService.markAllAsRead();
      
      // Actualizar el estado local
      this.notifications = this.notifications.map(n => 
        unreadIds.includes(n.id) ? { ...n, isRead: true } : n
      );
      
      // Limpiar selección
      this.selectedNotifications = [];
      
      // Actualizar filtros y contadores
      this.applyFilters();
      this.updateCounts();
      
      this.toastService.success(`${unreadIds.length} notificaciones marcadas como leídas`);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      this.toastService.error('Error al marcar todas las notificaciones como leídas');
    } finally {
      this.loading = false;
    }
  }

  async deleteAllNotifications(): Promise<void> {
    if (this.filteredNotifications.length === 0) {
      this.toastService.warning('No hay notificaciones para eliminar');
      return;
    }

    const confirmed = confirm(`¿Está seguro de que desea eliminar TODAS las ${this.filteredNotifications.length} notificaciones? Esta acción no se puede deshacer.`);
    
    if (!confirmed) {
      return;
    }

    this.loading = true;

    try {
      const allIds = this.filteredNotifications.map(n => n.id);
      
      // Eliminar todas las notificaciones usando el servicio
      await this.notificationService.deleteMultipleNotifications(allIds);
      
      // Actualizar el estado local
      this.notifications = this.notifications.filter(n => 
        !allIds.includes(n.id)
      );
      
      // Limpiar selección
      this.selectedNotifications = [];
      
      // Actualizar filtros y contadores
      this.applyFilters();
      this.updateCounts();
      
      this.toastService.success(`${allIds.length} notificaciones eliminadas`);
    } catch (error) {
      console.error('Error deleting all notifications:', error);
      this.toastService.error('Error al eliminar todas las notificaciones');
    } finally {
      this.loading = false;
    }
  }

  // Métodos de utilidad para selección
  getSelectedCount(): number {
    return this.selectedNotifications.length;
  }

  getSelectedUnreadCount(): number {
    return this.selectedNotifications.filter(id => {
      const notification = this.notifications.find(n => n.id === id);
      return notification && !notification.isRead;
    }).length;
  }

  isAllSelected(): boolean {
    const pagedNotifications = this.getPagedNotifications();
    return pagedNotifications.length > 0 && 
           pagedNotifications.every(n => this.selectedNotifications.includes(n.id));
  }

  isPartiallySelected(): boolean {
    const pagedNotifications = this.getPagedNotifications();
    const selectedCount = pagedNotifications.filter(n => this.selectedNotifications.includes(n.id)).length;
    return selectedCount > 0 && selectedCount < pagedNotifications.length;
  }

  toggleSelectAll(): void {
    if (this.isAllSelected()) {
      this.deselectAllNotifications();
    } else {
      this.selectAllNotifications();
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

  // Métodos adicionales para filtros avanzados
  getActiveFiltersCount(): number {
    let count = 0;
    Object.values(this.filters).forEach(value => {
      if (value && value.toString().trim() !== '') {
        count++;
      }
    });
    return count;
  }

  hasActiveFilters(): boolean {
    return this.getActiveFiltersCount() > 0;
  }

  // Filtros rápidos
  filterByUnread(): void {
    this.filters.status = 'unread';
    this.applyFiltersToNotifications();
  }

  filterByRead(): void {
    this.filters.status = 'read';
    this.applyFiltersToNotifications();
  }

  filterByType(type: string): void {
    this.filters.type = type;
    this.applyFiltersToNotifications();
  }

  filterByPriority(priority: string): void {
    this.filters.priority = priority;
    this.applyFiltersToNotifications();
  }

  filterByToday(): void {
    const today = new Date();
    this.filters.dateFrom = today.toISOString().split('T')[0];
    this.filters.dateTo = today.toISOString().split('T')[0];
    this.applyFiltersToNotifications();
  }

  filterByWeek(): void {
    const today = new Date();
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    this.filters.dateFrom = weekAgo.toISOString().split('T')[0];
    this.filters.dateTo = today.toISOString().split('T')[0];
    this.applyFiltersToNotifications();
  }

  filterByMonth(): void {
    const today = new Date();
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    this.filters.dateFrom = monthAgo.toISOString().split('T')[0];
    this.filters.dateTo = today.toISOString().split('T')[0];
    this.applyFiltersToNotifications();
  }

  // Exportar filtros aplicados
  exportFilters(): any {
    return {
      ...this.filters,
      appliedAt: new Date().toISOString(),
      totalResults: this.filteredNotifications.length
    };
  }

  // Aplicar filtros desde objeto
  applyFiltersFromObject(filtersObj: any): void {
    this.filters = { ...this.filters, ...filtersObj };
    this.applyFiltersToNotifications();
  }

  // Métodos para el modal de detalle
  openNotificationDetail(notification: NotificationDto): void {
    this.selectedNotification = notification;
    this.showDetailModal = true;
  }

  closeNotificationDetail(): void {
    this.showDetailModal = false;
    this.selectedNotification = null;
  }

  onNotificationUpdated(updatedNotification: NotificationDto): void {
    // Actualizar la notificación en la lista local
    const index = this.notifications.findIndex(n => n.id === updatedNotification.id);
    if (index !== -1) {
      this.notifications[index] = updatedNotification;
      this.applyFilters();
      this.updateCounts();
    }
  }
}
