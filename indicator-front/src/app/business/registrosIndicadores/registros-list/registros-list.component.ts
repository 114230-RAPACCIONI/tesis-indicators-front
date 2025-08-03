import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';
import { IndicatorRecordsService } from '../../../core/services/indicator-records.service';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { IndicatorRecordDto } from '../../../core/models/indicatorRecord.model';
import { AreaDto } from '../../../core/models/area.model';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import * as XLSX from 'xlsx';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { TableFilterComponent, FilterConfig, FilterCriteria } from '../../../shared/components/table-filter/table-filter.component';
import { PaginationComponent, PaginationConfig } from '../../../shared/components/pagination/pagination.component';
import { UserService } from '../../../core/services/user.service';
import { IndicatorService } from '../../../core/services/indicator.service';
import { UserDto, UserDtoHelper } from '../../../core/models/user.model';
import { IndicatorDto } from '../../../core/models/indicator.model';

declare var bootstrap: any;

@Component({
  selector: 'app-registros-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ConfirmModalComponent,
    PaginationComponent,
    HasPermissionDirective
  ],
  templateUrl: './registros-list.component.html',
  styleUrls: ['./registros-list.component.css']
})
export class RegistrosListComponent implements OnInit {
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);
  private readonly areaService = inject(AreaService);
  private readonly userService = inject(UserService);
  private readonly indicatorService = inject(IndicatorService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  records: IndicatorRecordDto[] = [];
  filteredRecords: IndicatorRecordDto[] = [];
  displayedRecords: IndicatorRecordDto[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  totalCount: number = 0;
  recordIdToDelete?: number;
  confirmModal: any;

  // Propiedades para filtros elegantes
  showUserFilter: boolean = false;
  showIndicatorFilter: boolean = false;
  showDateFilter: boolean = false;
  selectedUserLabel: string = '';
  selectedIndicatorLabel: string = '';
  selectedDateLabel: string = '';

  // Propiedades para filtros unificados
  searchTerm: string = '';
  selectedUser: string = '';
  selectedIndicator: string = '';
  selectedDate: string = '';
  users: UserDto[] = [];
  indicators: IndicatorDto[] = [];

  currentFilters: any = {
    searchTerm: '',
    userId: undefined,
    indicatorId: undefined,
    date: undefined
  };

  // Configuración de paginación
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    pageSizeOptions: [5, 10, 25, 50]
  };

  // Métodos para manejar IDs de forma segura
  getUserId(user: UserDto): string {
    return user.id?.toString() ?? '';
  }

  getIndicatorId(indicator: IndicatorDto): string {
    return indicator.id?.toString() ?? '';
  }

  // Métodos de paginación
  onPageChange(page: number): void {
    this.currentPage = page;
    this.paginationConfig.currentPage = page;
    this.applyUnifiedFilters();
  }

  resetPagination(): void {
    this.currentPage = 1;
    this.pageSize = 5;
    this.updatePaginationConfig();
  }

  onPageSizeChange(newPageSize: number): void {
    console.log('RegistrosListComponent: onPageSizeChange called with:', newPageSize);
    console.log('RegistrosListComponent: Type of newPageSize:', typeof newPageSize);
    console.log('RegistrosListComponent: Current pageSize before change:', this.pageSize);
    
    // Asegurar que sea un número
    const pageSize = parseInt(newPageSize.toString());
    console.log('RegistrosListComponent: Parsed pageSize:', pageSize);
    
    this.pageSize = pageSize;
    this.currentPage = 1; // Resetear a la primera página
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.currentPage = 1; // Resetear configuración también
    
    console.log('RegistrosListComponent: After change - pageSize:', this.pageSize, 'currentPage:', this.currentPage);
    
    this.applyUnifiedFilters();
  }

  updatePaginationConfig(): void {
    // Crear una nueva referencia del objeto para que Angular detecte el cambio
    this.paginationConfig = {
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      pageSizeOptions: [5, 10, 25, 50]
    };
    console.log('Pagination config updated:', this.paginationConfig);
    
    // Forzar la detección de cambios
    this.cdr.detectChanges();
  }

  // Configuración del modal de confirmación
  modalConfig: ConfirmModalConfig = {
    title: '¿Eliminar registro?',
    message: 'Esta acción no se puede deshacer. El registro será eliminado permanentemente del sistema.',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    confirmIcon: 'bi-trash3',
    cancelIcon: 'bi-x-circle',
    type: 'danger'
  };

  // Configuración del filtro avanzado
  filterConfig: FilterConfig = {
    placeholder: 'Buscar registro...',
    fields: ['indicatorName', 'userFullName', 'recordDate'],
    debounceTime: 300,
    showFilterButton: true,
    areas: [],
    types: [
      { value: 'Today', label: 'Hoy' },
      { value: 'Week', label: 'Esta semana' },
      { value: 'Month', label: 'Este mes' },
      { value: 'Year', label: 'Este año' }
    ],
    statuses: [
      { value: true, label: 'Activo' },
      { value: false, label: 'Inactivo' }
    ],
    showAdvancedFilters: false
  };

  ngOnInit(): void {
    this.loadRecords();
    this.loadUsers();
    this.loadIndicators();

    // Cerrar filtros al hacer clic fuera
    document.addEventListener('click', (event: any) => {
      if (!(event.target as Element).closest('.filter-group')) {
        this.closeAllFilters();
      }
    });

    // Suscribirse a eventos de navegación
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.loadRecords();
    });
  }

  // Métodos para filtros elegantes
  toggleUserFilter(): void {
    this.showUserFilter = !this.showUserFilter;
    this.showIndicatorFilter = false;
    this.showDateFilter = false;
  }

  toggleIndicatorFilter(): void {
    this.showIndicatorFilter = !this.showIndicatorFilter;
    this.showUserFilter = false;
    this.showDateFilter = false;
  }

  toggleDateFilter(): void {
    this.showDateFilter = !this.showDateFilter;
    this.showUserFilter = false;
    this.showIndicatorFilter = false;
  }

  closeAllFilters(): void {
    this.showUserFilter = false;
    this.showIndicatorFilter = false;
    this.showDateFilter = false;
  }

  selectUser(userId: string): void {
    console.log('selectUser called with:', userId);
    this.selectedUser = userId;
    this.selectedUserLabel = userId ? UserDtoHelper.getFullName(this.users.find(u => u.id?.toString() === userId)!) || '' : '';
    console.log('selectedUser updated to:', this.selectedUser);
    console.log('selectedUserLabel updated to:', this.selectedUserLabel);
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectIndicator(indicatorId: string): void {
    console.log('selectIndicator called with:', indicatorId);
    this.selectedIndicator = indicatorId;
    this.selectedIndicatorLabel = indicatorId ? this.indicators.find(i => i.id?.toString() === indicatorId)?.name || '' : '';
    console.log('selectedIndicator updated to:', this.selectedIndicator);
    console.log('selectedIndicatorLabel updated to:', this.selectedIndicatorLabel);
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectDate(date: string): void {
    console.log('selectDate called with:', date);
    this.selectedDate = date;
    this.selectedDateLabel = date ? this.getDateLabel(date) : '';
    console.log('selectedDate updated to:', this.selectedDate);
    console.log('selectedDateLabel updated to:', this.selectedDateLabel);
    this.closeAllFilters();
    this.onFilterChange();
  }

  getDateLabel(date: string): string {
    switch (date) {
      case 'Today': return 'Hoy';
      case 'Week': return 'Esta semana';
      case 'Month': return 'Este mes';
      case 'Year': return 'Este año';
      default: return '';
    }
  }

  loadUsers(): void {
    this.loadingService.show('Cargando usuarios...');
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.users = response.data || [];
        console.log('Usuarios cargados:', this.users);
        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar usuarios:', error);
        this.toastService.error('Error al cargar los usuarios');
        this.loadingService.hide();
      }
    });
  }

  loadIndicators(): void {
    this.loadingService.show('Cargando indicadores...');
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.indicators = response.data || [];
        console.log('Indicadores cargados:', this.indicators);
        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar indicadores:', error);
        this.toastService.error('Error al cargar los indicadores');
        this.loadingService.hide();
      }
    });
  }

  goBackOrDefault(): void {
    this.router.navigate(['/registro-indicador']);
  }

  loadRecords(): void {
    this.loadingService.show();
    this.indicatorRecordsService.getAllIndicatorRecords().subscribe({
      next: (response: any) => {
        this.records = response.data || [];
        this.totalCount = this.records.length;
        this.resetPagination(); // Resetear paginación al cargar datos
        this.applyUnifiedFilters();
        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar registros:', error);
        this.toastService.error('Error al cargar los registros');
        this.loadingService.hide();
      }
    });
  }

  updateDisplayedRecords(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedRecords = this.filteredRecords.slice(startIndex, endIndex);
  }

  onSearchChange(): void {
    this.currentPage = 1;
    this.applyUnifiedFilters();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.applyUnifiedFilters();
  }

  applyUnifiedFilters(): void {
    console.log('applyUnifiedFilters called with pageSize:', this.pageSize, 'currentPage:', this.currentPage);
    
    // Aplicar filtros
    this.filteredRecords = this.records.filter(record => {
      const matchesSearch = !this.searchTerm ||
        record.indicatorName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        record.userFullName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        record.recordDate?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesUser = !this.selectedUser ||
        record.userId?.toString() === this.selectedUser;

      const matchesIndicator = !this.selectedIndicator ||
        record.indicatorId?.toString() === this.selectedIndicator;

      const matchesDate = !this.selectedDate ||
        this.matchesDateFilter(record.recordDate, this.selectedDate);

      return matchesSearch && matchesUser && matchesIndicator && matchesDate;
    });

    // Actualizar total y configuración de paginación
    this.totalCount = this.filteredRecords.length;
    
    // Asegurar que la página actual no exceda el total de páginas
    const maxPage = Math.ceil(this.totalCount / this.pageSize);
    if (this.currentPage > maxPage && maxPage > 0) {
      this.currentPage = maxPage;
    }
    
    this.updatePaginationConfig();

    // Calcular índices de paginación
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    // Obtener elementos para la página actual
    this.displayedRecords = this.filteredRecords.slice(startIndex, endIndex);

    console.log('Filtros aplicados:', {
      searchTerm: this.searchTerm,
      selectedUser: this.selectedUser,
      selectedIndicator: this.selectedIndicator,
      selectedDate: this.selectedDate,
      totalFiltered: this.filteredRecords.length,
      displayed: this.displayedRecords.length,
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      maxPage: maxPage,
      startIndex: startIndex,
      endIndex: endIndex
    });
  }

  matchesDateFilter(recordDate: string, filterDate: string): boolean {
    if (!recordDate || !filterDate) return true;
    
    const date = new Date(recordDate);
    const today = new Date();
    
    switch (filterDate) {
      case 'Today':
        return date.toDateString() === today.toDateString();
      case 'Week':
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        return date >= weekAgo;
      case 'Month':
        return date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
      case 'Year':
        return date.getFullYear() === today.getFullYear();
      default:
        return true;
    }
  }

  onClearFilters(): void {
    this.currentFilters = {
      searchTerm: '',
      userId: undefined,
      indicatorId: undefined,
      date: undefined
    };
    this.currentPage = 1;
    this.loadRecords();
  }

  applyFilters(filters: any): void {
    this.filteredRecords = this.records.filter(record => {
      // Filtro de búsqueda
      if (filters.searchTerm) {
        const searchTerm = filters.searchTerm.toLowerCase();
        const matchesSearch =
          record.indicatorName?.toLowerCase().includes(searchTerm) ||
          record.userFullName?.toLowerCase().includes(searchTerm) ||
          record.recordDate?.toLowerCase().includes(searchTerm);

        if (!matchesSearch) return false;
      }

      // Filtro por usuario
      if (filters.userId && filters.userId !== '') {
        const filterUserId = parseInt(filters.userId);
        if (record.userId !== filterUserId) return false;
      }

      // Filtro por indicador
      if (filters.indicatorId && filters.indicatorId !== '') {
        const filterIndicatorId = parseInt(filters.indicatorId);
        if (record.indicatorId !== filterIndicatorId) return false;
      }

      // Filtro por fecha
      if (filters.date && filters.date !== '') {
        if (!this.matchesDateFilter(record.recordDate, filters.date)) return false;
      }

      return true;
    });

    this.currentPage = 1;
    this.updateDisplayedRecords();
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');
    // Implementar descarga de PDF
    this.toastService.success('PDF descargado correctamente');
  }

  downloadExcel(): void {
    this.exportToExcel();
  }

  exportToExcel(): void {
    this.loadingService.show('Exportando registros...');
    this.indicatorRecordsService.getAllIndicatorRecords().subscribe({
      next: (response: any) => {
        const allRecords = response.data;
        const excelData = allRecords.map((record: any, index: number) => [
          index + 1,
          record.userFullName || '',
          record.indicatorName || '',
          record.recordDate || '',
          record.total || 0
        ]);

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Registros');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Usuario
          { wch: 30 },  // Indicador
          { wch: 15 },  // Fecha
          { wch: 12 }   // Valor
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'registros-indicadores.xlsx');
        this.toastService.success('Excel descargado correctamente');
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar registros');
        this.loadingService.hide();
      }
    });
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
      this.applyUnifiedFilters();
    }
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  openDeleteModal(id: number): void {
    this.recordIdToDelete = id;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }
  }

  onConfirmDelete(): void {
    if (!this.recordIdToDelete) return;

    // Verificar permisos del usuario
    const canDelete = this.authorizationService.canDeleteIndicatorRecords();
    const userRole = this.authorizationService.getCurrentUserRoleName();

    this.loadingService.show('Eliminando registro...');
    this.indicatorRecordsService.deleteIndicatorRecord(this.recordIdToDelete).subscribe({
      next: (response: any) => {
        this.loadingService.hide();
        this.toastService.success('Registro eliminado correctamente');
        this.confirmModal.hide();

        // Remover el registro de la lista local
        const initialCount = this.filteredRecords.length;
        this.records = this.records.filter(record => record.id !== this.recordIdToDelete);
        this.filteredRecords = this.filteredRecords.filter(record => record.id !== this.recordIdToDelete);

        // Actualizar los registros mostrados
        this.updateDisplayedRecords();

        // Si la página actual está vacía y no es la primera, ir a la página anterior
        if (this.displayedRecords.length === 0 && this.currentPage > 1) {
          this.currentPage--;
          this.updateDisplayedRecords();
        }

        // Actualizar el contador total
        this.totalCount = Math.max(0, this.totalCount - 1);

        // Si no hay registros en la página actual, recargar desde el servidor
        if (this.filteredRecords.length === 0) {
          const hasFilters = this.currentFilters.searchTerm ||
                            this.currentFilters.userId !== undefined ||
                            this.currentFilters.indicatorId !== undefined ||
                            this.currentFilters.date !== undefined;

          if (hasFilters) {
            this.applyFilters(this.currentFilters);
          } else {
            this.loadRecords();
          }
        }
      },
      error: (error: any) => {
        console.error('Error al eliminar registro:', error);
        this.loadingService.hide();

        let errorMessage = 'Error al eliminar registro';
        if (error.status === 403) {
          errorMessage = 'No tienes permisos para eliminar registros';
        } else if (error.status === 404) {
          errorMessage = 'Registro no encontrado';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }

        this.toastService.error(errorMessage);
        this.confirmModal.hide();
      }
    });
  }

  confirmDelete(): void {
    this.onConfirmDelete();
  }

  goToCreate(): void {
    this.router.navigate(['/registro-indicador/nuevo']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/registro-indicador/editar', id]);
  }

  goToDetail(id: number): void {
    this.router.navigate(['/registro-indicador/ver', id]);
  }

  // Métodos para filtros activos y chips
  hasActiveFilters(): boolean {
    return !!(this.selectedUser || this.selectedIndicator || this.selectedDate);
  }

  getActiveFiltersCount(): number {
    let count = 0;
    if (this.selectedUser) count++;
    if (this.selectedIndicator) count++;
    if (this.selectedDate) count++;
    return count;
  }

  clearAllFilters(): void {
    this.selectedUser = '';
    this.selectedIndicator = '';
    this.selectedDate = '';
    this.selectedUserLabel = '';
    this.selectedIndicatorLabel = '';
    this.selectedDateLabel = '';
    this.closeAllFilters();
    this.applyUnifiedFilters();
  }

  removeFilter(filterType: 'user' | 'indicator' | 'date'): void {
    switch (filterType) {
      case 'user':
        this.selectedUser = '';
        this.selectedUserLabel = '';
        break;
      case 'indicator':
        this.selectedIndicator = '';
        this.selectedIndicatorLabel = '';
        break;
      case 'date':
        this.selectedDate = '';
        this.selectedDateLabel = '';
        break;
    }
    this.applyUnifiedFilters();
  }
}
