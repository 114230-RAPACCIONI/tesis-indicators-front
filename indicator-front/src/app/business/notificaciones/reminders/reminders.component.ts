import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { 
  Reminder, 
  CreateReminderRequest, 
  UpdateReminderRequest, 
  ReminderFilter, 
  ReminderFrequency,
  ReminderStats 
} from '../../../core/interfaces/reminder.interface';

@Component({
  selector: 'app-reminders',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reminders.component.html',
  styleUrls: ['./reminders.component.css']
})
export class RemindersComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Datos
  reminders: Reminder[] = [];
  filteredReminders: Reminder[] = [];
  stats: ReminderStats | null = null;
  loading = false;

  // Selección
  selectedReminders: Set<number> = new Set();

  // Filtros
  showFilters = false;
  filters: ReminderFilter = {};
  reminderForm: FormGroup;

  // Paginación
  currentPage = 1;
  pageSize = 10;
  totalPages = 0;
  pageSizeOptions = [5, 10, 20, 50];

  // Modal
  showCreateModal = false;
  showEditModal = false;
  editingReminder: Reminder | null = null;

  // Enums
  reminderFrequencies = Object.values(ReminderFrequency);
  ReminderFrequency = ReminderFrequency; // Exponer el enum para el template

  constructor(
    private notificationService: NotificationService,
    private toastService: ToastService,
    private loadingService: LoadingService,
    private fb: FormBuilder
  ) {
    this.reminderForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      scheduledDate: ['', [Validators.required]],
      areaId: [null],
      indicatorId: [null],
      frequency: [ReminderFrequency.Once, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadReminders();
    this.loadStats();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ===== CARGA DE DATOS =====

  async loadReminders(): Promise<void> {
    this.loading = true;
    this.loadingService.show('Cargando recordatorios...');

    try {
      const response = await this.notificationService.getReminders(
        this.currentPage, 
        this.pageSize, 
        this.filters
      ).toPromise();

      if (response) {
        this.reminders = response.data;
        this.filteredReminders = response.data;
        this.totalPages = response.totalPages;
        this.calculatePagination();
      }
    } catch (error) {
      console.error('Error cargando recordatorios:', error);
      this.toastService.showError('Error al cargar los recordatorios');
    } finally {
      this.loading = false;
      this.loadingService.hide();
    }
  }

  async loadStats(): Promise<void> {
    try {
      const response = await this.notificationService.getReminderStats().toPromise();
      if (response) {
        this.stats = response;
      }
    } catch (error) {
      console.error('Error cargando estadísticas:', error);
    }
  }

  // ===== FILTROS =====

  applyFilters(): void {
    this.currentPage = 1;
    this.loadReminders();
  }

  clearFilters(): void {
    this.filters = {};
    this.currentPage = 1;
    this.loadReminders();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // ===== PAGINACIÓN =====

  calculatePagination(): void {
    this.totalPages = Math.ceil(this.filteredReminders.length / this.pageSize);
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadReminders();
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.loadReminders();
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

  toggleReminderSelection(id: number): void {
    if (this.selectedReminders.has(id)) {
      this.selectedReminders.delete(id);
    } else {
      this.selectedReminders.add(id);
    }
  }

  selectAllReminders(): void {
    this.pagedReminders.forEach(reminder => {
      this.selectedReminders.add(reminder.id);
    });
  }

  deselectAllReminders(): void {
    this.selectedReminders.clear();
  }

  toggleSelectAll(): void {
    if (this.isAllSelected) {
      this.deselectAllReminders();
    } else {
      this.selectAllReminders();
    }
  }

  // ===== CRUD OPERATIONS =====

  async createReminder(): Promise<void> {
    if (this.reminderForm.valid) {
      this.loading = true;
      this.loadingService.show('Creando recordatorio...');

      try {
        const reminderData: CreateReminderRequest = this.reminderForm.value;
        await this.notificationService.createTestReminder(reminderData).toPromise();
        
        this.toastService.showSuccess('Recordatorio creado exitosamente');
        this.closeCreateModal();
        this.loadReminders();
        this.loadStats();
      } catch (error) {
        console.error('Error creando recordatorio:', error);
        this.toastService.showError('Error al crear el recordatorio');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
    } else {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
    }
  }

  async updateReminder(): Promise<void> {
    if (this.reminderForm.valid && this.editingReminder) {
      this.loading = true;
      this.loadingService.show('Actualizando recordatorio...');

      try {
        const updateData: UpdateReminderRequest = this.reminderForm.value;
        await this.notificationService.updateReminder(this.editingReminder.id, updateData).toPromise();
        
        this.toastService.showSuccess('Recordatorio actualizado exitosamente');
        this.closeEditModal();
        this.loadReminders();
        this.loadStats();
      } catch (error) {
        console.error('Error actualizando recordatorio:', error);
        this.toastService.showError('Error al actualizar el recordatorio');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
    }
  }

  async deleteReminder(id: number): Promise<void> {
    if (confirm('¿Está seguro de que desea eliminar este recordatorio?')) {
      this.loading = true;
      this.loadingService.show('Eliminando recordatorio...');

      try {
        await this.notificationService.deleteReminder(id).toPromise();
        this.toastService.showSuccess('Recordatorio eliminado exitosamente');
        this.loadReminders();
        this.loadStats();
      } catch (error) {
        console.error('Error eliminando recordatorio:', error);
        this.toastService.showError('Error al eliminar el recordatorio');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
    }
  }

  async deleteSelectedReminders(): Promise<void> {
    if (this.selectedReminders.size === 0) {
      this.toastService.warning('Seleccione al menos un recordatorio');
      return;
    }

    if (confirm(`¿Está seguro de que desea eliminar ${this.selectedReminders.size} recordatorio(s)?`)) {
      this.loading = true;
      this.loadingService.show('Eliminando recordatorios...');

      try {
        const ids = Array.from(this.selectedReminders);
        await this.notificationService.deleteMultipleReminders(ids).toPromise();
        this.toastService.showSuccess(`${ids.length} recordatorio(s) eliminado(s) exitosamente`);
        this.selectedReminders.clear();
        this.loadReminders();
        this.loadStats();
      } catch (error) {
        console.error('Error eliminando recordatorios:', error);
        this.toastService.showError('Error al eliminar los recordatorios');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
    }
  }

  async toggleReminderStatus(id: number, isActive: boolean): Promise<void> {
    this.loading = true;
    this.loadingService.show('Cambiando estado del recordatorio...');

    try {
      if (isActive) {
        await this.notificationService.activateReminder(id).toPromise();
        this.toastService.showSuccess('Recordatorio activado');
      } else {
        await this.notificationService.deactivateReminder(id).toPromise();
        this.toastService.showSuccess('Recordatorio desactivado');
      }
      this.loadReminders();
      this.loadStats();
    } catch (error) {
      console.error('Error cambiando estado del recordatorio:', error);
        this.toastService.showError('Error al cambiar el estado del recordatorio');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
  }

  async completeReminder(id: number): Promise<void> {
    this.loading = true;
    this.loadingService.show('Completando recordatorio...');

    try {
      await this.notificationService.completeReminder(id).toPromise();
      this.toastService.showSuccess('Recordatorio marcado como completado');
      this.loadReminders();
      this.loadStats();
    } catch (error) {
      console.error('Error completando recordatorio:', error);
        this.toastService.showError('Error al completar el recordatorio');
      } finally {
        this.loading = false;
        this.loadingService.hide();
      }
  }

  // ===== MODALES =====

  openCreateModal(): void {
    this.reminderForm.reset({
      frequency: ReminderFrequency.Once,
      scheduledDate: new Date().toISOString().slice(0, 16)
    });
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.reminderForm.reset();
  }

  openEditModal(reminder: Reminder): void {
    this.editingReminder = reminder;
    this.reminderForm.patchValue({
      title: reminder.title,
      message: reminder.message,
      scheduledDate: new Date(reminder.scheduledDate).toISOString().slice(0, 16),
      areaId: reminder.areaId,
      indicatorId: reminder.indicatorId,
      frequency: reminder.frequency || ReminderFrequency.Once
    });
    this.showEditModal = true;
  }

  closeEditModal(): void {
    this.showEditModal = false;
    this.editingReminder = null;
    this.reminderForm.reset();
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

  getFrequencyDisplayName(frequency: ReminderFrequency): string {
    const names: { [key in ReminderFrequency]: string } = {
      [ReminderFrequency.Once]: 'Una vez',
      [ReminderFrequency.Daily]: 'Diario',
      [ReminderFrequency.Weekly]: 'Semanal',
      [ReminderFrequency.Monthly]: 'Mensual'
    };
    return names[frequency] || frequency;
  }

  getFrequencyClass(frequency: ReminderFrequency): string {
    const classes: { [key in ReminderFrequency]: string } = {
      [ReminderFrequency.Once]: 'badge-secondary',
      [ReminderFrequency.Daily]: 'badge-primary',
      [ReminderFrequency.Weekly]: 'badge-info',
      [ReminderFrequency.Monthly]: 'badge-warning'
    };
    return classes[frequency] || 'badge-secondary';
  }

  getStatusClass(isActive: boolean, isCompleted: boolean): string {
    if (isCompleted) return 'badge-success';
    if (isActive) return 'badge-primary';
    return 'badge-secondary';
  }

  getStatusText(isActive: boolean, isCompleted: boolean): string {
    if (isCompleted) return 'Completado';
    if (isActive) return 'Activo';
    return 'Inactivo';
  }

  isOverdue(reminder: Reminder): boolean {
    if (reminder.isCompleted) return false;
    return new Date(reminder.scheduledDate) < new Date();
  }

  // ===== COMPUTED PROPERTIES =====

  get totalCount(): number {
    return this.reminders.length;
  }

  get activeCount(): number {
    return this.reminders.filter(r => r.isActive && !r.isCompleted).length;
  }

  get completedCount(): number {
    return this.reminders.filter(r => r.isCompleted).length;
  }

  get overdueCount(): number {
    return this.reminders.filter(r => this.isOverdue(r)).length;
  }

  get filteredCount(): number {
    return this.filteredReminders.length;
  }

  get selectedCount(): number {
    return this.selectedReminders.size;
  }

  get pagedReminders(): Reminder[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredReminders.slice(startIndex, endIndex);
  }

  get paginationInfo(): string {
    const start = (this.currentPage - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage * this.pageSize, this.filteredCount);
    return `Mostrando ${start}-${end} de ${this.filteredCount} recordatorios`;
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
    return this.pagedReminders.length > 0 && 
           this.pagedReminders.every(reminder => this.selectedReminders.has(reminder.id));
  }

  get isPartiallySelected(): boolean {
    const selectedInPage = this.pagedReminders.filter(reminder => 
      this.selectedReminders.has(reminder.id)
    ).length;
    return selectedInPage > 0 && selectedInPage < this.pagedReminders.length;
  }
}
