import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { IndicatorService } from '../../../core/services/indicator.service';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import * as XLSX from 'xlsx';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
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
    HasPermissionDirective,
  ],
  templateUrl: './indicator-list.component.html',
  styleUrls: ['./indicator-list.component.css']
})
export class IndicatorListComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  private isLoading = false;

  indicators: IndicatorDto[] = [];
  filteredIndicators: IndicatorDto[] = [];
  displayedIndicators: IndicatorDto[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  totalCount: number = 0;
  indicatorIdToDelete?: number;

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

  // Configuración de paginación
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    pageSizeOptions: [5, 10, 25, 50]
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

  ngOnInit(): void {
    this.loadIndicators();
    this.loadAreas();

    // Cerrar filtros al hacer clic fuera
    document.addEventListener('click', (event: any) => {
      if (!(event.target as Element).closest('.filter-group')) {
        this.closeAllFilters();
      }
    });

    // Suscribirse a eventos de navegación con limpieza automática
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.loadIndicators();
    });
  }

  ngAfterViewInit(): void {
    // Forzar detección de cambios después de que la vista esté inicializada
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Métodos de paginación
  onPageChange(page: number): void {
    this.currentPage = page;
    this.paginationConfig.currentPage = page;
    this.applyUnifiedFilters();
  }

  onPageSizeChange(newPageSize: number): void {
    const pageSize = parseInt(newPageSize.toString());
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.paginationConfig.pageSize = pageSize;
    this.paginationConfig.currentPage = 1;
    this.applyUnifiedFilters();
  }

  updatePaginationConfig(): void {
    this.paginationConfig = {
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      pageSizeOptions: [5, 10, 25, 50]
    };
    this.cdr.detectChanges();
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
    this.selectedArea = areaId;
    this.selectedAreaLabel = areaId ? this.areas.find(a => a.id.toString() === areaId)?.name || '' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectType(type: string): void {
    this.selectedType = type;
    this.selectedTypeLabel = type ? this.indicatorTypes.find(t => t.value === type)?.label || '' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.selectedStatusLabel = status === 'true' ? 'Activo' : status === 'false' ? 'Inactivo' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  loadAreas(): void {
    this.areaService.getAllAreas().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        const areasData = response.data || response.Data || [];
        // Filtrar áreas según el rol del usuario
        this.areas = this.authorizationService.isAdmin() 
          ? areasData 
          : areasData.filter((area: any) => 
              this.authorizationService.getUserAreaIds().includes(area.id)
            );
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
    if (this.isLoading) {
      console.log('⏸️ loadIndicators: Ya hay una carga en progreso, omitiendo...');
      return; // Evitar cargas duplicadas
    }
    
    console.log('🔍 loadIndicators: Iniciando carga de indicadores...');
    this.isLoading = true;
    
    this.indicatorService.getAllIndicators().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        console.log('📥 loadIndicators: Respuesta recibida:', response);
        
        // Manejar respuesta exitosa o con datos válidos
        const rawData = response.data || response.Data || [];
        console.log(`📊 loadIndicators: Datos sin filtrar: ${rawData.length} indicadores`);
        
        // Filtrar indicadores por área del usuario si no es admin
        const isAdmin = this.authorizationService.isAdmin();
        console.log(`👤 loadIndicators: Usuario es admin: ${isAdmin}`);
        
        if (isAdmin) {
          this.indicators = rawData;
        } else {
          const userAreaIds = this.authorizationService.getUserAreaIds();
          console.log(`🏥 loadIndicators: Áreas del usuario:`, userAreaIds);
          this.indicators = this.authorizationService.filterIndicatorsByUserAreas(rawData);
          console.log(`✅ loadIndicators: Indicadores filtrados: ${this.indicators.length} indicadores`);
        }
        
        this.totalCount = this.indicators.length;
        this.currentPage = 1;
        this.pageSize = 5;
        
        console.log(`📋 loadIndicators: Aplicando filtros... Total: ${this.totalCount}`);
        this.applyUnifiedFilters();
        
        console.log(`✅ loadIndicators: Filtros aplicados. Indicadores mostrados: ${this.displayedIndicators.length}`);
        this.isLoading = false;
        
        // Forzar detección de cambios después de cargar datos
        setTimeout(() => {
          this.cdr.detectChanges();
          console.log('🔄 loadIndicators: Detección de cambios forzada');
        }, 0);
      },
      error: (error: any) => {
        console.error('❌ loadIndicators: Error al cargar indicadores:', error);
        console.error('❌ loadIndicators: Detalles del error:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error
        });
        
        // Solo mostrar error si realmente no hay datos
        if (!error.error?.data && !error.error?.Data) {
          console.error('❌ loadIndicators: No hay datos en la respuesta de error');
          this.toastService.error('Error al cargar los indicadores');
          this.indicators = [];
          this.totalCount = 0;
          this.applyUnifiedFilters();
        } else {
          // Si hay datos en el error, intentar usarlos
          console.log('⚠️ loadIndicators: Hay datos en la respuesta de error, intentando usarlos...');
          const errorData = error.error?.data || error.error?.Data || [];
          console.log(`📊 loadIndicators: Datos del error: ${errorData.length} indicadores`);
          
          const isAdmin = this.authorizationService.isAdmin();
          if (isAdmin) {
            this.indicators = errorData;
          } else {
            this.indicators = this.authorizationService.filterIndicatorsByUserAreas(errorData);
          }
          
          this.totalCount = this.indicators.length;
          console.log(`✅ loadIndicators: Indicadores procesados del error: ${this.totalCount}`);
          this.applyUnifiedFilters();
        }
        this.isLoading = false;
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
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');

    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allIndicators = response.data;
        const filteredIndicators = allIndicators.filter((indicator: any) => {
          // Aplicar los mismos filtros que en la tabla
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

        // Crear PDF usando jsPDF con import dinámico
        import('jspdf').then(({ jsPDF }) => {
          import('jspdf-autotable').then((autoTable) => {
            const doc = new jsPDF();

            // Título del documento
            doc.setFontSize(18);
            doc.text('Listado de Indicadores', 14, 22);
            doc.setFontSize(10);
            doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

            autoTable.default(doc, {
              head: [['#', 'Nombre', 'Descripción', 'Área', 'Tipo', 'Frecuencia', 'Objetivo', 'Estado']],
              body: filteredIndicators.map((indicator: any, index: number) => [
                index + 1,
                indicator.name || '',
                indicator.description || '',
                indicator.area?.name || 'Sin área',
                this.indicatorTypeLabels[indicator.type] || indicator.type || '',
                this.measurementFrequencyLabels[indicator.frequency] || indicator.frequency || '',
                indicator.target || 0,
                indicator.isActive ? 'Activo' : 'Inactivo'
              ]),
              startY: 35,
              styles: {
                fontSize: 8,
                cellPadding: 2
              },
              headStyles: {
                fillColor: [66, 139, 202],
                textColor: 255,
                fontStyle: 'bold'
              },
              alternateRowStyles: {
                fillColor: [245, 245, 245]
              }
            });

            doc.save('indicadores.pdf');
          }).catch(error => {
            this.toastService.error('Error al generar el PDF');
          });
        }).catch(error => {
          this.toastService.error('Error al generar el PDF');
        });
      },
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar PDF:', error);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  downloadExcel(): void {
    this.exportToExcel();
  }

  exportToExcel(): void {
    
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
        
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar indicadores');
        
      }
    });
  }

  openDeleteModal(id: number): void {
    this.indicatorIdToDelete = id;
  }

  onConfirmDelete(): void {
    if (!this.indicatorIdToDelete) return;

    
    this.indicatorService.deleteIndicator(this.indicatorIdToDelete).subscribe({
      next: (response: any) => {
        
        this.toastService.success('Indicador eliminado correctamente');

        // Remover el indicador de la lista local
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
      },
      error: (error: any) => {
        console.error('Error al eliminar indicador:', error);
        

        let errorMessage = 'Error al eliminar indicador';
        if (error.status === 403) {
          errorMessage = 'No tienes permisos para eliminar indicadores';
        } else if (error.status === 404) {
          errorMessage = 'Indicador no encontrado';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }

        this.toastService.error(errorMessage);
      }
    });
  }

  // Métodos para filtros activos y chips
  hasActiveFilters(): boolean {
    return !!(this.selectedArea || this.selectedType || this.selectedStatus);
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
}
