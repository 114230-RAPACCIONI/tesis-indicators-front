import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs/operators';
import { IndicatorService } from '../../../core/services/indicator.service';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { AreaDto } from '../../../core/models/area.model';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { IndicatorType, MeasurementFrequency, AlertColor } from '../../../core/models/enum.model';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import * as XLSX from 'xlsx';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { TableFilterComponent, FilterConfig, FilterCriteria } from '../../../shared/components/table-filter/table-filter.component';
import { PaginationComponent, PaginationConfig } from '../../../shared/components/pagination/pagination.component';

declare var bootstrap: any;

@Component({
  selector: 'app-indicator-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ConfirmModalComponent,
    PaginationComponent,
    HasPermissionDirective
  ],
  templateUrl: './indicator-list.component.html',
  styleUrls: ['./indicator-list.component.css']
})
export class IndicatorListComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  indicators: IndicatorDto[] = [];
  filteredIndicators: IndicatorDto[] = [];
  displayedIndicators: IndicatorDto[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  totalCount: number = 0;
  indicatorIdToDelete?: number;
  confirmModal: any;


  // Propiedades para filtros elegantes
  showAreaFilter: boolean = false;
  showTypeFilter: boolean = false;
  showStatusFilter: boolean = false;
  selectedAreaLabel: string = '';
  selectedTypeLabel: string = '';
  selectedStatusLabel: string = '';

  // Propiedades para filtros unificados
  searchTerm: string = '';
  selectedArea: string = '';
  selectedType: string = '';
  selectedStatus: string = '';
  areas: any[] = [];
  indicatorTypes = [
    { value: 'Quantity', label: 'Cantidad' },
    { value: 'Percentage', label: 'Porcentaje' },
    { value: 'Time', label: 'Tiempo' },
    { value: 'Rate', label: 'Tasa' },
    { value: 'Index', label: 'Índice' }
  ];

  currentFilters: any = {
    searchTerm: '',
    areaId: undefined,
    type: undefined,
    status: undefined
  };

  // Configuración de paginación
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    pageSizeOptions: [5, 10, 25, 50]
  };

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
    console.log('IndicatorListComponent: onPageSizeChange called with:', newPageSize);
    console.log('IndicatorListComponent: Type of newPageSize:', typeof newPageSize);
    console.log('IndicatorListComponent: Current pageSize before change:', this.pageSize);
    
    // Asegurar que sea un número
    const pageSize = parseInt(newPageSize.toString());
    console.log('IndicatorListComponent: Parsed pageSize:', pageSize);
    
    this.pageSize = pageSize;
    this.currentPage = 1; // Resetear a la primera página
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.currentPage = 1; // Resetear configuración también
    
    console.log('IndicatorListComponent: After change - pageSize:', this.pageSize, 'currentPage:', this.currentPage);
    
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

  // Labels para mostrar nombres amigables de los enums
  indicatorTypeLabels: { [key: string]: string } = {
    'Quantity': 'Cantidad',
    'Percentage': 'Porcentaje',
    'Time': 'Tiempo',
    'Rate': 'Tasa',
    'Index': 'Índice'
  };

  measurementFrequencyLabels: { [key: string]: string } = {
    'Daily': 'Diario',
    'Weekly': 'Semanal',
    'Monthly': 'Mensual',
    'Quarterly': 'Trimestral',
    'Yearly': 'Anual'
  };

  alertColorLabels: { [key: string]: string } = {
    'Green': 'Verde',
    'Yellow': 'Amarillo',
    'Orange': 'Naranja',
    'Red': 'Rojo'
  };

  // Configuración del modal de confirmación
  modalConfig: ConfirmModalConfig = {
    title: '¿Eliminar indicador?',
    message: 'Esta acción no se puede deshacer. El indicador será eliminado permanentemente del sistema.',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    confirmIcon: 'bi-trash3',
    cancelIcon: 'bi-x-circle',
    type: 'danger'
  };

  // Configuración del filtro avanzado
  filterConfig: FilterConfig = {
    placeholder: 'Buscar indicador...',
    fields: ['name', 'description', 'area.name'],
    debounceTime: 300,
    showFilterButton: true,
    areas: [],
    types: [
      { value: 'Quantity', label: 'Cantidad' },
      { value: 'Percentage', label: 'Porcentaje' },
      { value: 'Time', label: 'Tiempo' },
      { value: 'Rate', label: 'Tasa' },
      { value: 'Index', label: 'Índice' }
    ],
    statuses: [
      { value: true, label: 'Activo' },
      { value: false, label: 'Inactivo' }
    ],
    showAdvancedFilters: false
  };

  ngOnInit(): void {
    this.loadIndicators();
    this.loadAreas();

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
      this.loadIndicators();
    });
  }

  // Métodos para filtros elegantes
  toggleAreaFilter(): void {
    this.showAreaFilter = !this.showAreaFilter;
    this.showTypeFilter = false;
    this.showStatusFilter = false;
  }

  toggleTypeFilter(): void {
    this.showTypeFilter = !this.showTypeFilter;
    this.showAreaFilter = false;
    this.showStatusFilter = false;
  }

  toggleStatusFilter(): void {
    this.showStatusFilter = !this.showStatusFilter;
    this.showAreaFilter = false;
    this.showTypeFilter = false;
  }

  closeAllFilters(): void {
    this.showAreaFilter = false;
    this.showTypeFilter = false;
    this.showStatusFilter = false;
  }

  selectArea(areaId: string): void {
    console.log('selectArea called with:', areaId);
    this.selectedArea = areaId;
    this.selectedAreaLabel = areaId ? this.areas.find(a => a.id.toString() === areaId)?.name || '' : '';
    console.log('selectedArea updated to:', this.selectedArea);
    console.log('selectedAreaLabel updated to:', this.selectedAreaLabel);
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectType(type: string): void {
    console.log('selectType called with:', type);
    this.selectedType = type;
    this.selectedTypeLabel = type ? this.indicatorTypes.find(t => t.value === type)?.label || '' : '';
    console.log('selectedType updated to:', this.selectedType);
    console.log('selectedTypeLabel updated to:', this.selectedTypeLabel);
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectStatus(status: string): void {
    console.log('selectStatus called with:', status);
    this.selectedStatus = status;
    this.selectedStatusLabel = status === 'true' ? 'Activo' : status === 'false' ? 'Inactivo' : '';
    console.log('selectedStatus updated to:', this.selectedStatus);
    console.log('selectedStatusLabel updated to:', this.selectedStatusLabel);
    this.closeAllFilters();
    this.onFilterChange();
  }

  loadAreas(): void {
    this.areaService.getAllAreas().subscribe({
      next: (response: any) => {
        const areasData = response.data || response.Data || [];
        this.areas = areasData;
      },
      error: (error: any) => {
        console.error('Error al cargar áreas:', error);
      }
    });
  }

  goBackOrDefault(): void {
    this.router.navigate(['/indicadores']);
  }

  loadIndicators(): void {
    this.loadingService.show();
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.indicators = response.data || [];
        this.totalCount = this.indicators.length;
        this.resetPagination(); // Resetear paginación al cargar datos
        this.applyUnifiedFilters();
        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar indicadores:', error);
        this.toastService.error('Error al cargar los indicadores');
        this.loadingService.hide();
      }
    });
  }

  updateDisplayedIndicators(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedIndicators = this.filteredIndicators.slice(startIndex, endIndex);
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
    this.filteredIndicators = this.indicators.filter(indicator => {
      const matchesSearch = !this.searchTerm ||
        indicator.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (indicator.description && indicator.description.toLowerCase().includes(this.searchTerm.toLowerCase()));

      const matchesArea = !this.selectedArea ||
        indicator.area?.id.toString() === this.selectedArea;

      const matchesType = !this.selectedType ||
        indicator.type === this.selectedType;

      const matchesStatus = !this.selectedStatus ||
        indicator.isActive.toString() === this.selectedStatus;

      return matchesSearch && matchesArea && matchesType && matchesStatus;
    });

    // Actualizar total y configuración de paginación
    this.totalCount = this.filteredIndicators.length;
    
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
    this.displayedIndicators = this.filteredIndicators.slice(startIndex, endIndex);

    console.log('Filtros aplicados:', {
      searchTerm: this.searchTerm,
      selectedArea: this.selectedArea,
      selectedType: this.selectedType,
      selectedStatus: this.selectedStatus,
      totalFiltered: this.filteredIndicators.length,
      displayed: this.displayedIndicators.length,
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      maxPage: maxPage,
      startIndex: startIndex,
      endIndex: endIndex
    });
  }

  onClearFilters(): void {
    this.currentFilters = {
      searchTerm: '',
      areaId: undefined,
      type: undefined,
      status: undefined
    };
    this.currentPage = 1;
    this.loadIndicators();
  }

  applyFilters(filters: any): void {
    this.filteredIndicators = this.indicators.filter(indicator => {
      // Filtro de búsqueda
      if (filters.searchTerm) {
        const searchTerm = filters.searchTerm.toLowerCase();
        const matchesSearch =
          indicator.name?.toLowerCase().includes(searchTerm) ||
          indicator.description?.toLowerCase().includes(searchTerm) ||
          indicator.area?.name?.toLowerCase().includes(searchTerm);

        if (!matchesSearch) return false;
      }

      // Filtro por área - convertir a número para comparación
      if (filters.areaId && filters.areaId !== '') {
        const filterAreaId = parseInt(filters.areaId);
        if (indicator.area?.id !== filterAreaId) return false;
      }

      // Filtro por tipo
      if (filters.type && filters.type !== '') {
        if (indicator.type !== filters.type) return false;
      }

      // Filtro por estado - convertir a boolean para comparación
      if (filters.status !== undefined && filters.status !== null && filters.status !== '') {
        const filterStatus = filters.status === 'true' || filters.status === true;
        if (indicator.isActive !== filterStatus) return false;
      }

      return true;
    });

    this.currentPage = 1;
    this.updateDisplayedIndicators();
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
    this.loadingService.show('Exportando indicadores...');
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        const allIndicators = response.data;
        const excelData = allIndicators.map((indicator: any, index: number) => [
          index + 1,
          indicator.name || '',
          indicator.description || '',
          indicator.area?.name || 'Sin área',
          this.indicatorTypeLabels[indicator.type] || indicator.type || '',
          this.measurementFrequencyLabels[indicator.frequency] || indicator.frequency || '',
          indicator.target || 0,
          indicator.minLimit || 0,
          indicator.maxLimit || 0,
          indicator.isActive ? 'Activo' : 'Inactivo',
          indicator.requiresJustification ? 'Sí' : 'No'
        ]);

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Indicadores');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre
          { wch: 40 },  // Descripción
          { wch: 20 },  // Área
          { wch: 15 },  // Tipo
          { wch: 15 },  // Frecuencia
          { wch: 12 },  // Objetivo
          { wch: 12 },  // Límite Min
          { wch: 12 },  // Límite Max
          { wch: 10 },  // Estado
          { wch: 15 }   // Justificación
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'indicadores.xlsx');
        this.toastService.success('Excel descargado correctamente');
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar indicadores');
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
    this.indicatorIdToDelete = id;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }
  }

  onConfirmDelete(): void {
    if (!this.indicatorIdToDelete) return;

    // Verificar permisos del usuario
    const canDelete = this.authorizationService.canDeleteIndicators();
    const userRole = this.authorizationService.getCurrentUserRoleName();

    this.loadingService.show('Eliminando indicador...');
    this.indicatorService.deleteIndicator(this.indicatorIdToDelete).subscribe({
      next: (response: any) => {
        this.loadingService.hide();
        this.toastService.success('Indicador eliminado correctamente');
        this.confirmModal.hide();

        // Remover el indicador de la lista local
        const initialCount = this.filteredIndicators.length;
        this.indicators = this.indicators.filter(indicator => indicator.id !== this.indicatorIdToDelete);
        this.filteredIndicators = this.filteredIndicators.filter(indicator => indicator.id !== this.indicatorIdToDelete);

        // Actualizar los indicadores mostrados
        this.updateDisplayedIndicators();

        // Si la página actual está vacía y no es la primera, ir a la página anterior
        if (this.displayedIndicators.length === 0 && this.currentPage > 1) {
          this.currentPage--;
          this.updateDisplayedIndicators();
        }

        // Actualizar el contador total
        this.totalCount = Math.max(0, this.totalCount - 1);

        // Si no hay indicadores en la página actual, recargar desde el servidor
        if (this.filteredIndicators.length === 0) {
          const hasFilters = this.currentFilters.searchTerm ||
                            this.currentFilters.areaId ||
                            this.currentFilters.type !== undefined ||
                            this.currentFilters.status !== undefined;

          if (hasFilters) {
            this.applyFilters(this.currentFilters);
          } else {
            this.loadIndicators();
          }
        }
      },
      error: (error: any) => {
        console.error('Error al eliminar indicador:', error);
        this.loadingService.hide();

        let errorMessage = 'Error al eliminar indicador';
        if (error.status === 403) {
          errorMessage = 'No tienes permisos para eliminar indicadores';
        } else if (error.status === 404) {
          errorMessage = 'Indicador no encontrado';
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
    this.router.navigate(['/indicadores/nuevo']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/indicadores/editar', id]);
  }

  goToDetail(id: number): void {
    this.router.navigate(['/indicadores/ver', id]);
  }

  getAlertColorType(alertColor: string): string {
    switch (alertColor) {
      case AlertColor.Green:
        return 'success';
      case AlertColor.Yellow:
        return 'warning';
      case AlertColor.Orange:
        return 'warning';
      case AlertColor.Red:
        return 'danger';
      default:
        return 'secondary';
    }
  }

  // Métodos para filtros activos y chips
  hasActiveFilters(): boolean {
    return !!(this.selectedArea || this.selectedType || this.selectedStatus);
  }

  getActiveFiltersCount(): number {
    let count = 0;
    if (this.selectedArea) count++;
    if (this.selectedType) count++;
    if (this.selectedStatus) count++;
    return count;
  }

  clearAllFilters(): void {
    this.selectedArea = '';
    this.selectedType = '';
    this.selectedStatus = '';
    this.selectedAreaLabel = '';
    this.selectedTypeLabel = '';
    this.selectedStatusLabel = '';
    this.closeAllFilters();
    this.applyUnifiedFilters();
  }

  removeFilter(filterType: 'area' | 'type' | 'status'): void {
    switch (filterType) {
      case 'area':
        this.selectedArea = '';
        this.selectedAreaLabel = '';
        break;
      case 'type':
        this.selectedType = '';
        this.selectedTypeLabel = '';
        break;
      case 'status':
        this.selectedStatus = '';
        this.selectedStatusLabel = '';
        break;
    }
    this.applyUnifiedFilters();
  }
}
