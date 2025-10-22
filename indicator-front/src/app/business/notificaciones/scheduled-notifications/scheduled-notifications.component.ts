import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { NotificationService, ScheduledNotification } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { NotificationType, NotificationPriority } from '../../../core/interfaces/notification-preference.interface';

@Component({
  selector: 'app-scheduled-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './scheduled-notifications.component.html',
  styleUrls: ['./scheduled-notifications.component.css']
})
export class ScheduledNotificationsComponent implements OnInit, OnDestroy {
  private readonly notificationService = inject(NotificationService);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  // Datos
  scheduledNotifications: ScheduledNotification[] = [];
  filteredNotifications: ScheduledNotification[] = [];
 
  // Estados
  loading = false;
  selectedNotifications: number[] = [];
  showFilters = false;
  showCreateModal = false;
 
  // Paginación
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  pageSizeOptions = [5, 10, 20, 50];
 
  // Filtros
  filters = {
    type: '',
    priority: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    search: ''
  };

  // Propiedades computadas
  get totalCount(): number {
    return this.scheduledNotifications.length;
  }

  get activeCount(): number {
    return this.scheduledNotifications.filter(n => n.isActive).length;
  }

  get inactiveCount(): number {
    return this.scheduledNotifications.filter(n => !n.isActive).length;
  }

  get filteredCount(): number {
    return this.filteredNotifications.length;
  }

  get selectedCount(): number {
    return this.selectedNotifications.length;
  }

  get pagedNotifications(): ScheduledNotification[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredNotifications.slice(startIndex, endIndex);
  }

  get paginationInfo(): string {
    const startIndex = (this.currentPage - 1) * this.pageSize + 1;
    const endIndex = Math.min(this.currentPage * this.pageSize, this.filteredNotifications.length);
    return `Mostrando ${startIndex} - ${endIndex} de ${this.filteredNotifications.length} notificaciones`;
  }

  get pageNumbers(): number[] {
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

  get activeFiltersCount(): number {
    let count = 0;
    if (this.filters.type) count++;
    if (this.filters.priority) count++;
    if (this.filters.status) count++;
    if (this.filters.dateFrom) count++;
    if (this.filters.dateTo) count++;
    if (this.filters.search) count++;
    return count;
  }

  get hasActiveFilters(): boolean {
    return this.activeFiltersCount > 0;
  }

  get isAllSelected(): boolean {
    const pagedNotifications = this.pagedNotifications;
    return pagedNotifications.length > 0 &&
           pagedNotifications.every(n => this.selectedNotifications.includes(n.id));
  }

  get isPartiallySelected(): boolean {
    const pagedNotifications = this.pagedNotifications;
    const selectedCount = pagedNotifications.filter(n => this.selectedNotifications.includes(n.id)).length;
    return selectedCount > 0 && selectedCount < pagedNotifications.length;
  }

  // Enums para el template
  notificationTypes = NotificationType;
  notificationPriorities = NotificationPriority;

  // Subscripciones
  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.loadScheduledNotifications();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  async loadScheduledNotifications(): Promise<void> {
    this.loading = true;
    try {
      // Obtener notificaciones programadas del backend
      const response = await this.notificationService.getScheduledNotifications().toPromise();
      this.scheduledNotifications = response?.data || [];
      this.applyFilters();
    } catch (error) {
      console.error('Error loading scheduled notifications:', error);
      this.toastService.error('Error al cargar notificaciones programadas');
      // En caso de error, inicializar con array vacío
      this.scheduledNotifications = [];
      this.applyFilters();
    } finally {
      this.loading = false;
    }
  }

  applyFilters(): void {
    let filtered = [...this.scheduledNotifications];

    // Filtro por tipo
    if (this.filters.type) {
      filtered = filtered.filter(n => n.type === this.filters.type);
    }

    // Filtro por prioridad
    if (this.filters.priority) {
      filtered = filtered.filter(n => n.priority === this.filters.priority);
    }

    // Filtro por estado
    if (this.filters.status) {
      if (this.filters.status === 'active') {
        filtered = filtered.filter(n => n.isActive);
      } else if (this.filters.status === 'inactive') {
        filtered = filtered.filter(n => !n.isActive);
      }
    }

    // Filtro por fecha
    if (this.filters.dateFrom) {
      filtered = filtered.filter(n => new Date(n.scheduledDate) >= new Date(this.filters.dateFrom));
    }
    if (this.filters.dateTo) {
      filtered = filtered.filter(n => new Date(n.scheduledDate) <= new Date(this.filters.dateTo));
    }

    // Filtro por búsqueda
    if (this.filters.search) {
      const search = this.filters.search.toLowerCase();
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(search) ||
        n.message.toLowerCase().includes(search) ||
        n.type.toLowerCase().includes(search) ||
        n.priority.toLowerCase().includes(search)
      );
    }

    this.filteredNotifications = filtered;
    this.calculatePagination();
  }

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredNotifications.length / this.pageSize);
    if (this.currentPage > this.totalPages) {
      this.currentPage = 1;
    }
  }

  // Métodos de paginación
  onPageChange(page: number): void {
    this.currentPage = page;
    this.scrollToTop();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.calculatePagination();
  }

  goToFirstPage(): void {
    this.currentPage = 1;
    this.scrollToTop();
  }

  goToLastPage(): void {
    this.currentPage = this.totalPages;
    this.scrollToTop();
  }

  goToPreviousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.scrollToTop();
    }
  }

  goToNextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.scrollToTop();
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Métodos de filtros
  clearFilters(): void {
    this.filters = {
      type: '',
      priority: '',
      status: '',
      dateFrom: '',
      dateTo: '',
      search: ''
    };
    this.applyFilters();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // Métodos de selección
  toggleNotificationSelection(id: number): void {
    const index = this.selectedNotifications.indexOf(id);
    if (index > -1) {
      this.selectedNotifications.splice(index, 1);
    } else {
      this.selectedNotifications.push(id);
    }
  }

  selectAllNotifications(): void {
    this.selectedNotifications = this.pagedNotifications.map(n => n.id);
  }

  deselectAllNotifications(): void {
    this.selectedNotifications = [];
  }

  toggleSelectAll(): void {
    if (this.isAllSelected) {
      this.deselectAllNotifications();
    } else {
      this.selectAllNotifications();
    }
  }

  // Métodos de acciones
  async activateNotification(id: number): Promise<void> {
    this.loading = true;
    try {
      await this.notificationService.activateScheduledNotification(id).toPromise();
      // Recargar datos del backend
      await this.loadScheduledNotifications();
      this.toastService.success('Notificación activada');
    } catch (error) {
      console.error('Error activating notification:', error);
      this.toastService.error('Error al activar notificación');
    } finally {
      this.loading = false;
    }
  }

  async deactivateNotification(id: number): Promise<void> {
    this.loading = true;
    try {
      await this.notificationService.deactivateScheduledNotification(id).toPromise();
      // Recargar datos del backend
      await this.loadScheduledNotifications();
      this.toastService.success('Notificación desactivada');
    } catch (error) {
      console.error('Error deactivating notification:', error);
      this.toastService.error('Error al desactivar notificación');
    } finally {
      this.loading = false;
    }
  }

  async deleteNotification(id: number): Promise<void> {
    const confirmed = confirm('¿Está seguro de que desea eliminar esta notificación programada?');
    if (!confirmed) return;

    this.loading = true;
    try {
      await this.notificationService.deleteScheduledNotification(id).toPromise();
      // Recargar datos del backend
      await this.loadScheduledNotifications();
      this.selectedNotifications = this.selectedNotifications.filter(selectedId => selectedId !== id);
      this.toastService.success('Notificación programada eliminada');
    } catch (error) {
      console.error('Error deleting notification:', error);
      this.toastService.error('Error al eliminar notificación programada');
    } finally {
      this.loading = false;
    }
  }

  async deleteSelectedNotifications(): Promise<void> {
    if (this.selectedNotifications.length === 0) {
      this.toastService.warning('Seleccione al menos una notificación');
      return;
    }

    const confirmed = confirm(`¿Está seguro de que desea eliminar ${this.selectedNotifications.length} notificaciones programadas?`);
    if (!confirmed) return;

    this.loading = true;
    try {
      await this.notificationService.deleteMultipleScheduledNotifications(this.selectedNotifications).toPromise();
      // Recargar datos del backend
      await this.loadScheduledNotifications();
      this.selectedNotifications = [];
      this.toastService.success(`${this.selectedNotifications.length} notificaciones programadas eliminadas`);
    } catch (error) {
      console.error('Error deleting notifications:', error);
      this.toastService.error('Error al eliminar notificaciones programadas');
    } finally {
      this.loading = false;
    }
  }

  // Métodos de utilidad
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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

  isScheduledForToday(notification: ScheduledNotification): boolean {
    const today = new Date();
    const scheduledDate = new Date(notification.scheduledDate);
    return scheduledDate.toDateString() === today.toDateString();
  }

  isScheduledForTomorrow(notification: ScheduledNotification): boolean {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const scheduledDate = new Date(notification.scheduledDate);
    return scheduledDate.toDateString() === tomorrow.toDateString();
  }

  isOverdue(notification: ScheduledNotification): boolean {
    const now = new Date();
    const scheduledDate = new Date(notification.scheduledDate);
    return scheduledDate < now && notification.isActive;
  }
}
