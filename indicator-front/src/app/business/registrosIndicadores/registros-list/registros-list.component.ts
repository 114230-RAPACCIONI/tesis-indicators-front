import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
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
export class RegistrosListComponent implements OnInit, OnDestroy, AfterViewInit {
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
  private destroy$ = new Subject<void>();
  private isLoading = false;

  records: IndicatorRecordDto[] = [];
  filteredRecords: IndicatorRecordDto[] = [];
  displayedRecords: IndicatorRecordDto[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  totalCount: number = 0;
  recordIdToDelete?: number;

  // Propiedades para filtros elegantes
  showUserFilter: boolean = false;
  showIndicatorFilter: boolean = false;
  showDateFilter: boolean = false;
  showDateRangeFilter: boolean = false;
  selectedUserLabel: string = '';
  selectedIndicatorLabel: string = '';
  selectedDateLabel: string = '';
  selectedDateRangeLabel: string = '';

  // Propiedades para filtros unificados
  searchTerm: string = '';
  selectedUser: string = '';
  selectedIndicator: string = '';
  selectedDate: string = '';
  selectedDateRange: string = '';
  startDate: string = '';
  endDate: string = '';
  users: UserDto[] = [];
  indicators: IndicatorDto[] = [];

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

    // Suscribirse a eventos de navegación con limpieza automática
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.loadRecords();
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
  toggleUserFilter(): void {
    this.showUserFilter = !this.showUserFilter;
    this.showIndicatorFilter = false;
    this.showDateFilter = false;
    this.showDateRangeFilter = false;
  }

  toggleIndicatorFilter(): void {
    this.showIndicatorFilter = !this.showIndicatorFilter;
    this.showUserFilter = false;
    this.showDateFilter = false;
    this.showDateRangeFilter = false;
  }

  toggleDateFilter(): void {
    this.showDateFilter = !this.showDateFilter;
    this.showUserFilter = false;
    this.showIndicatorFilter = false;
    this.showDateRangeFilter = false;
  }

  toggleDateRangeFilter(): void {
    this.showDateRangeFilter = !this.showDateRangeFilter;
    this.showUserFilter = false;
    this.showIndicatorFilter = false;
    this.showDateFilter = false;
  }

  closeAllFilters(): void {
    this.showUserFilter = false;
    this.showIndicatorFilter = false;
    this.showDateFilter = false;
    this.showDateRangeFilter = false;
  }

  selectUser(userId: string): void {
    this.selectedUser = userId;
    this.selectedUserLabel = userId ? UserDtoHelper.getFullName(this.users.find(u => u.id?.toString() === userId)!) || '' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectIndicator(indicatorId: string): void {
    this.selectedIndicator = indicatorId;
    this.selectedIndicatorLabel = indicatorId ? this.indicators.find(i => i.id?.toString() === indicatorId)?.name || '' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectDate(date: string): void {
    this.selectedDate = date;
    this.selectedDateLabel = date ? this.getDateLabel(date) : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectDateRange(): void {
    if (this.startDate && this.endDate) {
      this.selectedDateRange = `${this.startDate}_${this.endDate}`;
      this.selectedDateRangeLabel = `${this.startDate} - ${this.endDate}`;
      this.closeAllFilters();
      this.onFilterChange();
    }
  }

  clearDateRange(): void {
    this.startDate = '';
    this.endDate = '';
    this.selectedDateRange = '';
    this.selectedDateRangeLabel = '';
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
    // Solo cargar usuarios si el usuario tiene permisos (admin o gestor)
    // Para usuarios regulares, solo mostrar el usuario actual en los filtros
    if (!this.authorizationService.isAdmin() && !this.authorizationService.isGestor()) {
      // Usuario regular: solo mostrar su propio usuario
      const currentUser = this.authorizationService.getCurrentUser();
      if (currentUser) {
        this.users = [currentUser];
      } else {
        this.users = [];
      }
      return;
    }

    // Admin o Gestor: cargar todos los usuarios (o usuarios filtrados por área)
    this.userService.getAllUsers().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        const rawUsers = response.data || response.Data || [];
        
        // Si es gestor, filtrar usuarios por área
        if (this.authorizationService.isGestor() && !this.authorizationService.isAdmin()) {
          const userAreaIds = this.authorizationService.getUserAreaIds();
          this.users = rawUsers.filter((user: any) => {
            const userAreas = user.userAreas?.map((ua: any) => ua.area?.id) || [];
            return userAreas.some((areaId: number) => userAreaIds.includes(areaId));
          });
        } else {
          this.users = rawUsers;
        }
      },
      error: (error: any) => {
        // Si es un error 403 (Forbidden), no mostrar error ya que es esperado para usuarios sin permisos
        if (error.status === 403) {
          console.log('Usuario sin permisos para ver todos los usuarios, usando solo usuario actual');
          const currentUser = this.authorizationService.getCurrentUser();
          if (currentUser) {
            this.users = [currentUser];
          } else {
            this.users = [];
          }
        } else {
          console.error('Error al cargar usuarios:', error);
          // Solo mostrar toast si no es un error de permisos
          if (error.status !== 403) {
            this.toastService.error('Error al cargar los usuarios');
          }
        }
      }
    });
  }

  loadIndicators(): void {
    this.indicatorService.getAllIndicators().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.indicators = response.data || [];
      },
      error: (error: any) => {
        console.error('Error al cargar indicadores:', error);
        this.toastService.error('Error al cargar los indicadores');
      }
    });
  }

  goBackOrDefault(): void {
    this.router.navigate(['/registro-indicador']);
  }

  loadRecords(): void {
    if (this.isLoading) {
      console.log('⏸️ loadRecords: Ya hay una carga en progreso, omitiendo...');
      return; // Evitar cargas duplicadas
    }
    
    console.log('🔍 loadRecords: Iniciando carga de registros...');
    this.isLoading = true;
    
    this.indicatorRecordsService.getAllIndicatorRecords().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        console.log('📥 loadRecords: Respuesta recibida:', response);
        
        // Manejar respuesta exitosa o con datos válidos
        const rawData = response.data || response.Data || [];
        console.log(`📊 loadRecords: Datos sin filtrar: ${rawData.length} registros`);
        
        // Mostrar estructura del primer registro para debugging
        if (rawData.length > 0) {
          console.log('📋 loadRecords: Estructura del primer registro:', {
            id: rawData[0].id,
            indicatorId: rawData[0].indicatorId,
            areaId: rawData[0].areaId,
            hasIndicator: !!rawData[0].indicator,
            indicatorAreaId: rawData[0].indicator?.areaId,
            indicatorArea: rawData[0].indicator?.area,
            indicatorAreaIdFromArea: rawData[0].indicator?.area?.id
          });
        }
        
        // Filtrar registros por área del usuario si no es admin
        // Los registros se filtran por el área del indicador asociado
        const isAdmin = this.authorizationService.isAdmin();
        console.log(`👤 loadRecords: Usuario es admin: ${isAdmin}`);
        
        if (isAdmin) {
          this.records = rawData;
        } else {
          this.records = this.filterRecordsByUserAreas(rawData);
        }
        
        this.totalCount = this.records.length;
        this.currentPage = 1;
        this.pageSize = 5;
        
        console.log(`📋 loadRecords: Aplicando filtros... Total: ${this.totalCount}`);
        this.applyUnifiedFilters();
        
        console.log(`✅ loadRecords: Filtros aplicados. Registros mostrados: ${this.displayedRecords.length}`);
        this.isLoading = false;
        
        // Forzar detección de cambios después de cargar datos
        setTimeout(() => {
          this.cdr.detectChanges();
          console.log('🔄 loadRecords: Detección de cambios forzada');
        }, 0);
      },
      error: (error: any) => {
        console.error('❌ loadRecords: Error al cargar registros:', error);
        console.error('❌ loadRecords: Detalles del error:', {
          status: error.status,
          statusText: error.statusText,
          message: error.message,
          error: error.error
        });
        
        // Solo mostrar error si realmente no hay datos
        if (!error.error?.data && !error.error?.Data) {
          console.error('❌ loadRecords: No hay datos en la respuesta de error');
          this.toastService.error('Error al cargar los registros');
          this.records = [];
          this.totalCount = 0;
          this.applyUnifiedFilters();
        } else {
          // Si hay datos en el error, intentar usarlos
          console.log('⚠️ loadRecords: Hay datos en la respuesta de error, intentando usarlos...');
          const errorData = error.error?.data || error.error?.Data || [];
          console.log(`📊 loadRecords: Datos del error: ${errorData.length} registros`);
          
          const isAdmin = this.authorizationService.isAdmin();
          if (isAdmin) {
            this.records = errorData;
          } else {
            this.records = this.filterRecordsByUserAreas(errorData);
          }
          
          this.totalCount = this.records.length;
          console.log(`✅ loadRecords: Registros procesados del error: ${this.totalCount}`);
          this.applyUnifiedFilters();
        }
        this.isLoading = false;
      }
    });
  }

  /**
   * Filtra registros por área del usuario basándose en el área del indicador asociado
   */
  private filterRecordsByUserAreas(records: any[]): any[] {
    if (this.authorizationService.isAdmin()) {
      return records;
    }

    const userAreaIds = this.authorizationService.getUserAreaIds();
    console.log('🔍 filterRecordsByUserAreas: Filtrando registros por áreas del usuario:', userAreaIds);
    console.log('📊 filterRecordsByUserAreas: Total de registros sin filtrar:', records.length);
    
    const filtered = records.filter(record => {
      // El registro tiene un área del indicador (ahora viene directamente en AreaId)
      const indicatorAreaId = record.areaId || record.indicator?.areaId || record.indicator?.area?.id;
      const matches = indicatorAreaId && userAreaIds.includes(indicatorAreaId);
      
      if (!matches && indicatorAreaId) {
        console.log(`❌ Registro filtrado: Área ${indicatorAreaId} no está en áreas del usuario`);
      } else if (!indicatorAreaId) {
        console.log(`⚠️ Registro sin área:`, record);
      }
      
      return matches;
    });
    
    console.log(`✅ filterRecordsByUserAreas: Registros después de filtrar: ${filtered.length}`);
    return filtered;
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

      const matchesDateRange = !this.selectedDateRange ||
        this.matchesDateRangeFilter(record.recordDate, this.selectedDateRange);

      return matchesSearch && matchesUser && matchesIndicator && matchesDate && matchesDateRange;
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

  matchesDateRangeFilter(recordDate: string, dateRange: string): boolean {
    if (!recordDate || !dateRange) return true;

    const [startDateStr, endDateStr] = dateRange.split('_');
    if (!startDateStr || !endDateStr) return true;

    const recordDateObj = new Date(recordDate);
    const startDate = new Date(startDateStr);
    const endDate = new Date(endDateStr);

    // Ajustar endDate para incluir todo el día
    endDate.setHours(23, 59, 59, 999);

    return recordDateObj >= startDate && recordDateObj <= endDate;
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');

    this.indicatorRecordsService.getAllIndicatorRecords().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRecords = response.data;
        const filteredRecords = allRecords.filter((record: any) => {
          // Aplicar los mismos filtros que en la tabla
          const matchesSearch = !this.searchTerm ||
            record.userFullName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            record.indicatorName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            record.total?.toString().includes(this.searchTerm);

          const matchesUser = !this.selectedUser ||
            record.userId?.toString() === this.selectedUser;

          const matchesIndicator = !this.selectedIndicator ||
            record.indicatorId?.toString() === this.selectedIndicator;

          const matchesDate = !this.selectedDate ||
            this.matchesDateFilter(record.recordDate, this.selectedDate);

          const matchesDateRange = !this.selectedDateRange ||
            this.matchesDateRangeFilter(record.recordDate, this.selectedDateRange);

          return matchesSearch && matchesUser && matchesIndicator && matchesDate && matchesDateRange;
        });

        // Crear PDF usando jsPDF con import dinámico
        import('jspdf').then(({ jsPDF }) => {
          import('jspdf-autotable').then((autoTable) => {
            const doc = new jsPDF();

            // Título del documento
            doc.setFontSize(18);
            doc.text('Listado de Registros de Indicadores', 14, 22);
            doc.setFontSize(10);
            doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

            autoTable.default(doc, {
              head: [['#', 'Usuario', 'Indicador', 'Fecha', 'Valor']],
              body: filteredRecords.map((record: any, index: number) => [
                index + 1,
                record.userFullName || '',
                record.indicatorName || '',
                record.recordDate || '',
                record.total || 0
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

            doc.save('registros-indicadores.pdf');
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
        
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar registros');
        
      }
    });
  }

  openDeleteModal(id: number): void {
    this.recordIdToDelete = id;
  }

  onConfirmDelete(): void {
    if (!this.recordIdToDelete) return;

    
    this.indicatorRecordsService.deleteIndicatorRecord(this.recordIdToDelete).subscribe({
      next: (response: any) => {
        
        this.toastService.success('Registro eliminado correctamente');

        // Remover el registro de la lista local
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
      },
      error: (error: any) => {
        console.error('Error al eliminar registro:', error);
        

        let errorMessage = 'Error al eliminar registro';
        if (error.status === 403) {
          errorMessage = 'No tienes permisos para eliminar registros';
        } else if (error.status === 404) {
          errorMessage = 'Registro no encontrado';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }

        this.toastService.error(errorMessage);
      }
    });
  }

  // Métodos para filtros activos y chips
  hasActiveFilters(): boolean {
    return !!(this.selectedUser || this.selectedIndicator || this.selectedDate || this.selectedDateRange);
  }

  clearAllFilters(): void {
    this.selectedUser = '';
    this.selectedIndicator = '';
    this.selectedDate = '';
    this.selectedDateRange = '';
    this.startDate = '';
    this.endDate = '';
    this.selectedUserLabel = '';
    this.selectedIndicatorLabel = '';
    this.selectedDateLabel = '';
    this.selectedDateRangeLabel = '';
    this.closeAllFilters();
    this.applyUnifiedFilters();
  }
}
