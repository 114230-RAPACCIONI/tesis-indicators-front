import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { AreaDto } from '../../../core/models/area.model';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import * as XLSX from 'xlsx';
import { PaginationComponent, PaginationConfig } from '../../../shared/components/pagination/pagination.component';
import {HasPermissionDirective} from '../../../core/directives/permission.directive';

declare var bootstrap: any;

@Component({
  selector: 'app-area-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ConfirmModalComponent,
    PaginationComponent,
    HasPermissionDirective,
  ],
  templateUrl: './area-list.component.html',
  styleUrls: ['./area-list.component.css']
})
export class AreaListComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  private isLoading = false;

  areas: AreaDto[] = [];
  filteredAreas: AreaDto[] = [];
  displayedAreas: AreaDto[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  totalCount: number = 0;
  areaIdToDelete?: number;

  // Propiedades para filtros elegantes
  showStatusFilter: boolean = false;
  selectedStatusLabel: string = '';

  // Propiedades para filtros unificados
  searchTerm: string = '';
  selectedStatus: string = '';

  // Configuración de paginación
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    pageSizeOptions: [5, 10, 25, 50]
  };

  // Configuración del modal de confirmación
  modalConfig: ConfirmModalConfig = {
    title: '¿Eliminar área?',
    message: 'Esta acción no se puede deshacer. El área y todos sus indicadores asociados serán eliminados permanentemente.',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    confirmIcon: 'bi-trash3',
    cancelIcon: 'bi-x-circle',
    type: 'danger'
  };

  ngOnInit(): void {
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
      this.loadAreas();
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
  toggleStatusFilter(): void {
    this.showStatusFilter = !this.showStatusFilter;
  }

  closeAllFilters(): void {
    this.showStatusFilter = false;
  }

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.selectedStatusLabel = status === 'true' ? 'Activo' : status === 'false' ? 'Inactivo' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  goBackOrDefault(): void {
    this.router.navigate(['/areas']);
  }

  loadAreas(): void {
    if (this.isLoading) return; // Evitar cargas duplicadas
    
    this.isLoading = true;
    this.areaService.getVisibleAreas().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.areas = response.data || [];
        this.totalCount = this.areas.length;
        this.currentPage = 1;
        this.pageSize = 5;
        this.applyUnifiedFilters();
        this.isLoading = false;
        
        // Forzar detección de cambios después de cargar datos
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      },
      error: (error: any) => {
        console.error('Error al cargar áreas:', error);
        this.toastService.error('Error al cargar las áreas');
        this.isLoading = false;
      }
    });
  }

  updateDisplayedAreas(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedAreas = this.filteredAreas.slice(startIndex, endIndex);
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
    this.filteredAreas = this.areas.filter(area => {
      const matchesSearch = !this.searchTerm ||
        area.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (area.description && area.description.toLowerCase().includes(this.searchTerm.toLowerCase()));

      // Por ahora no aplicamos filtro de estado ya que no existe isActive en áreas
      // const matchesStatus = !this.selectedStatus ||
      //   area.isActive.toString() === this.selectedStatus;

      return matchesSearch;
    });

    // Actualizar total y configuración de paginación
    this.totalCount = this.filteredAreas.length;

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
    this.displayedAreas = this.filteredAreas.slice(startIndex, endIndex);
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');

    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allAreas = response.data;
        const filteredAreas = this.filterAreasByUserPermissions(allAreas);

        // Crear PDF usando jsPDF con import dinámico
        import('jspdf').then(({ jsPDF }) => {
          import('jspdf-autotable').then((autoTable) => {
            const doc = new jsPDF();

            // Título del documento
            doc.setFontSize(18);
            doc.text('Listado de Áreas', 14, 22);
            doc.setFontSize(10);
            doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

            autoTable.default(doc, {
              head: [['#', 'Nombre', 'Descripción']],
              body: filteredAreas.map((area, index) => [
                index + 1,
                area.name,
                area.description || 'Sin descripción'
              ]),
              startY: 35,
              styles: {
                fontSize: 9,
                cellPadding: 3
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

            doc.save('areas.pdf');
            this.toastService.success('PDF descargado correctamente');
          }).catch(error => {
            console.error('Error al cargar jspdf-autotable:', error);
            this.toastService.error('Error al generar el PDF');
          });
        }).catch(error => {
          console.error('Error al cargar jsPDF:', error);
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
    
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        const allAreas = response.data;
        const filteredAreas = this.filterAreasByUserPermissions(allAreas);

        const excelData = filteredAreas.map((area, index) => [
          index + 1,
          area.name || '',
          area.description || 'Sin descripción'
        ]);

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Áreas');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre
          { wch: 50 }   // Descripción
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'areas.xlsx');
        this.toastService.success('Excel descargado correctamente');
        
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar áreas');
        
      }
    });
  }

  openDeleteModal(id: number): void {
    this.areaIdToDelete = id;
  }

  onConfirmDelete(): void {
    if (!this.areaIdToDelete) return;

    
    this.areaService.deleteArea(this.areaIdToDelete).subscribe({
      next: (response: any) => {
        
        this.toastService.success('Área eliminada correctamente');

        // Remover el área de la lista local
        this.areas = this.areas.filter(area => area.id !== this.areaIdToDelete);
        this.filteredAreas = this.filteredAreas.filter(area => area.id !== this.areaIdToDelete);

        // Actualizar las áreas mostradas
        this.updateDisplayedAreas();

        // Si la página actual está vacía y no es la primera, ir a la página anterior
        if (this.displayedAreas.length === 0 && this.currentPage > 1) {
          this.currentPage--;
          this.updateDisplayedAreas();
        }

        // Actualizar el contador total
        this.totalCount = Math.max(0, this.totalCount - 1);
      },
      error: (error: any) => {
        console.error('Error al eliminar área:', error);
        

        let errorMessage = 'Error al eliminar área';
        if (error.status === 403) {
          errorMessage = 'No tienes permisos para eliminar áreas';
        } else if (error.status === 404) {
          errorMessage = 'Área no encontrada';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }

        this.toastService.error(errorMessage);
      }
    });
  }

  // Métodos para filtros activos y chips
  hasActiveFilters(): boolean {
    return !!(this.selectedStatus);
  }

  clearAllFilters(): void {
    this.selectedStatus = '';
    this.selectedStatusLabel = '';
    this.closeAllFilters();
    this.applyUnifiedFilters();
  }

  // Filtrar áreas basadas en los permisos del usuario
  private filterAreasByUserPermissions(areas: AreaDto[]): AreaDto[] {
    if (this.authorizationService.isAdmin()) {
      return areas; // Admin ve todas las áreas
    }

    // Para otros roles, solo mostrar las áreas a las que tienen acceso
    const userAreaIds = this.authorizationService.getUserAreaIds();
    return areas.filter(area => userAreaIds.includes(area.id));
  }
}
