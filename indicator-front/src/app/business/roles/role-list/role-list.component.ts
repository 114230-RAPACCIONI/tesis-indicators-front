import { Component, inject, OnInit, OnDestroy, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormControl, ReactiveFormsModule, FormsModule } from "@angular/forms";
import { RouterLink } from '@angular/router';
import { RoleService } from '../../../core/services/role.service';
import { RoleDto } from '../../../core/models/role.model';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ToastService } from '../../../core/services/toast.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { LoadingService } from '../../../core/services/loading.service';
import { PaginationComponent, PaginationConfig } from '../../../shared/components/pagination/pagination.component';
import { ConfirmModalComponent, ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
declare var bootstrap: any;
@Component({
  selector: 'app-role-list',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    HasPermissionDirective,
    PaginationComponent,
    ConfirmModalComponent
  ],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.css'
})
export class RoleListComponent implements OnInit, OnDestroy, AfterViewInit {

  private readonly roleService = inject(RoleService);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly loadingService = inject(LoadingService);
  private readonly cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  private isLoading = false;

  roles: RoleDto[] = [];
  message: string = '';
  roleIdToDelete?: number;
  confirmModal: any;
  filteredRoles: RoleDto[] = [];
  displayedRoles: RoleDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  // Filtros
  showStatusFilter = false;
  selectedStatus = '';
  selectedStatusLabel = '';

  // Configuración de paginación
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 10,
    totalCount: 0,
    pageSizeOptions: [5, 10, 25, 50]
  };

  // Configuración del modal
  modalConfig: ConfirmModalConfig = {
    title: 'Confirmar eliminación',
    message: '¿Estás seguro de que deseas eliminar este rol?',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    type: 'danger'
  };

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe((event) => {
      this.loadRoles();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goBackOrDefault(defaultRoute: string = '/roles') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.loadRoles();
    this.searchTerm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.onSearchChange();
    });
    this.updatePaginationConfig();
  }

  ngAfterViewInit(): void {
    // Forzar detección de cambios después de que la vista esté inicializada
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }

  loadRoles(): void {
    if (this.isLoading) return; // Evitar cargas duplicadas
    
    this.isLoading = true;
    this.roleService.getAllRoles().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.roles = response.data;
        this.applyFilters();
        this.updatePaginationConfig();
        this.updateDisplayedRoles();
        this.isLoading = false;
        
        // Forzar detección de cambios después de cargar datos
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar los roles');
        this.isLoading = false;
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.loadRoles();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  // Métodos de búsqueda y filtros
  onSearchChange(): void {
    this.applyFilters();
    this.updatePaginationConfig();
    this.updateDisplayedRoles();
  }

  applyFilters(): void {
    let filtered = [...this.roles];

    // Filtro por búsqueda
    const searchTerm = this.searchTerm.value?.toLowerCase() || '';
    if (searchTerm.trim()) {
      filtered = filtered.filter(role =>
        role.name.toLowerCase().includes(searchTerm)
      );
    }

    // Filtro por estado
    if (this.selectedStatus) {
      filtered = filtered.filter(role => {
        // Por ahora todos los roles se consideran activos
        // En el futuro se puede agregar un campo isActive al modelo
        return this.selectedStatus === 'active';
      });
    }

    this.filteredRoles = filtered;
    this.totalCount = filtered.length;
  }

  // Métodos de filtros
  toggleStatusFilter(): void {
    this.showStatusFilter = !this.showStatusFilter;
  }

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.selectedStatusLabel = this.getStatusLabel(status);
    this.showStatusFilter = false;
    this.applyFilters();
    this.updatePaginationConfig();
    this.updateDisplayedRoles();
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'active': return 'Activo';
      case 'inactive': return 'Inactivo';
      default: return '';
    }
  }

  hasActiveFilters(): boolean {
    return this.selectedStatus !== '';
  }

  clearAllFilters(): void {
    this.selectedStatus = '';
    this.selectedStatusLabel = '';
    this.searchTerm.setValue('');
    this.showStatusFilter = false;
    this.applyFilters();
    this.updatePaginationConfig();
    this.updateDisplayedRoles();
  }

  // Métodos de paginación
  updatePaginationConfig(): void {
    this.paginationConfig = {
      currentPage: this.currentPage,
      pageSize: this.pageSize,
      totalCount: this.totalCount,
      pageSizeOptions: [5, 10, 25, 50]
    };
  }

  updateDisplayedRoles(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedRoles = this.filteredRoles.slice(startIndex, endIndex);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.updateDisplayedRoles();
  }

  onPageSizeChange(pageSize: number): void {
    this.pageSize = pageSize;
    this.currentPage = 1;
    this.updateDisplayedRoles();
    this.updatePaginationConfig();
  }

  // Método legacy para compatibilidad
  filterRoles(searchTerm: string): RoleDto[] {
    if (!searchTerm.trim()) {
      return this.roles;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    return this.roles.filter(role =>
      role.name.toLowerCase().includes(searchTerm)
    );
  }

  openDeleteModal(roleId: number) {
    this.roleIdToDelete = roleId;
    // El modal se abrirá automáticamente con la configuración del modalConfig
  }

  onConfirmDelete(): void {
    if (this.roleIdToDelete) {
      this.roleService.deleteRole(this.roleIdToDelete).subscribe({
        next: (response: any) => {
          this.toastService.success('Rol eliminado correctamente');
          this.loadRoles();
          this.roleIdToDelete = undefined;
        },
        error: (error: any) => {
          this.toastService.error('Error al eliminar el rol');
        }
      });
    }
  }

  // Método legacy para compatibilidad
  confirmDelete() {
    this.onConfirmDelete();
  }
  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');
    
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRoles = response.data;
        const doc = new jsPDF();
        
        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Roles', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);
        
        autoTable(doc, {
          head: [['#', 'Nombre']],
          body: allRoles.map((role: RoleDto, index: number) => [
            index + 1,
            role.name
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
        
        doc.save('roles.pdf');
        this.toastService.success('PDF descargado correctamente');
      },
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar PDF:', error);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  downloadExcel(): void {
    this.toastService.info('Descargando Excel...');
    
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRoles = response.data;
        
        // Preparar datos para Excel
        const excelData = allRoles.map((role: RoleDto, index: number) => ({
          '#': index + 1,
          'Nombre': role.name
        }));
        
        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Roles');
        
        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre
          { wch: 50 }   // Descripción
        ];
        ws['!cols'] = colWidths;
        
        // Guardar archivo
        XLSX.writeFile(wb, 'roles.xlsx');
        this.toastService.success('Excel descargado correctamente');
      },
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }
  onSearch(): void {
    if (!this.searchTerm.value?.trim()) {
      this.filteredRoles = [...this.roles];
      return;
    }

    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
        this.filteredRoles = this.roles.filter(role =>
          role.name.toLowerCase().includes(this.searchTerm.value?.toLowerCase() || '')
        );
      },
      error: (error: any) => {
        this.toastService.error('Error al buscar roles');
      }
    });
  }

  onRefresh(): void {
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
        this.filteredRoles = [...this.roles];
        this.toastService.success('Lista actualizada');
      },
      error: (err: any) => {
        this.toastService.error('Error al actualizar la lista');
      }
    });
  }
} 