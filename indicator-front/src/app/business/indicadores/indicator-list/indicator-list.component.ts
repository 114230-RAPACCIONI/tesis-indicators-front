import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { IndicatorService } from '../../../core/services/indicator.service';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { IndicatorType, MeasurementFrequency, AlertColor } from '../../../core/models/enum.model';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import * as XLSX from 'xlsx';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { ConfirmModalComponent, ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { TableFilterComponent, FilterConfig, FilterCriteria } from '../../../shared/components/table-filter/table-filter.component';

declare var bootstrap: any;

@Component({
  selector: 'app-indicator-list',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    BadgeComponent,
    ConfirmModalComponent,
    TableFilterComponent,
    HasPermissionDirective,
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

  indicators: IndicatorDto[] = [];
  filteredIndicators: IndicatorDto[] = [];
  displayedIndicators: IndicatorDto[] = [];
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;
  indicatorIdToDelete?: number;
  confirmModal: any;
  currentFilters: FilterCriteria = {
    searchTerm: '',
    areaId: undefined,
    type: undefined,
    status: undefined
  };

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

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadIndicators();
    });
  }

  ngOnInit(): void {
    this.loadIndicators();
    this.loadAreas();
  }

  loadAreas(): void {
    this.areaService.getAllAreas().subscribe({
      next: (response: any) => {
        const areas = response.data || response.Data || [];
        
        this.filterConfig.areas = areas.map((area: any) => ({
          value: area.id,
          label: area.name
        }));
        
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
    this.loadingService.show('Cargando indicadores...');

    this.indicatorService.getPagedIndicators(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        // Filtrar indicadores por áreas autorizadas
        const rawIndicators = response.Items || response.items || [];
        this.indicators = this.authorizationService.filterIndicatorsByUserAreas(rawIndicators);
        this.filteredIndicators = [...this.indicators];
        this.totalCount = response.TotalCount || response.totalCount || this.indicators.length;
        this.updateDisplayedIndicators();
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
    const hasFilters = this.currentFilters.searchTerm ||
                      this.currentFilters.areaId ||
                      this.currentFilters.type !== undefined ||
                      this.currentFilters.status !== undefined;

    if (hasFilters) {
      // Paginación local para filtros
      const startIndex = (this.currentPage - 1) * this.pageSize;
      const endIndex = startIndex + this.pageSize;
      this.displayedIndicators = this.filteredIndicators.slice(startIndex, endIndex);
    } else {
      // Usar los indicadores filtrados del servidor
      this.displayedIndicators = this.filteredIndicators;
    }
  }

  onFilterChange(filters: FilterCriteria): void {
    this.currentFilters = filters;
    this.currentPage = 1;
    this.applyFilters(filters);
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

  onPageChange(page: number): void {
    this.currentPage = page;
    const hasFilters = this.currentFilters.searchTerm ||
                      this.currentFilters.areaId ||
                      this.currentFilters.type !== undefined ||
                      this.currentFilters.status !== undefined;

    if (hasFilters) {
      // Si hay filtros aplicados, actualizar la paginación local
      this.updateDisplayedIndicators();
    } else {
      this.loadIndicators();
    }
  }

  changePage(page: number): void {
    this.onPageChange(page);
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
}
