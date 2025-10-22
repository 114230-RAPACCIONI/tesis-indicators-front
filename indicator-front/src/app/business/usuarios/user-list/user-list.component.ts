import { Component, OnInit, OnDestroy, AfterViewInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { UserService } from '../../../core/services/user.service';
import { RoleService } from '../../../core/services/role.service';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { UserDto } from '../../../core/models/user.model';
import { RoleDto } from '../../../core/models/role.model';
import { AreaDto } from '../../../core/models/area.model';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import * as XLSX from 'xlsx';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { PaginationComponent, PaginationConfig } from '../../../shared/components/pagination/pagination.component';

declare var bootstrap: any;

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    ConfirmModalComponent,
    PaginationComponent,
    HasPermissionDirective,
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit, OnDestroy, AfterViewInit {
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  private isLoading = false;

  users: UserDto[] = [];
  filteredUsers: UserDto[] = [];
  displayedUsers: UserDto[] = [];
  currentPage: number = 1;
  pageSize: number = 5;
  totalCount: number = 0;
  userIdToDelete?: number;

  // Propiedades para filtros elegantes
  showRoleFilter: boolean = false;
  showStatusFilter: boolean = false;
  showAreaFilter: boolean = false;
  selectedRoleLabel: string = '';
  selectedStatusLabel: string = '';
  selectedAreaLabel: string = '';

  // Propiedades para filtros unificados
  searchTerm: string = '';
  selectedRole: string = '';
  selectedStatus: string = '';
  selectedArea: string = '';
  roles: RoleDto[] = [];
  areas: AreaDto[] = [];

  // Configuración de paginación
  paginationConfig: PaginationConfig = {
    currentPage: 1,
    pageSize: 5,
    totalCount: 0,
    pageSizeOptions: [5, 10, 25, 50]
  };

  // Configuración del modal de confirmación
  modalConfig: ConfirmModalConfig = {
    title: '¿Eliminar usuario?',
    message: 'Esta acción no se puede deshacer. El usuario será eliminado permanentemente del sistema.',
    confirmText: 'Eliminar',
    cancelText: 'Cancelar',
    confirmIcon: 'bi-trash3',
    cancelIcon: 'bi-x-circle',
    type: 'danger'
  };

  ngOnInit(): void {
    this.loadUsers();
    this.loadRoles();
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
      this.loadUsers();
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
  toggleRoleFilter(): void {
    this.showRoleFilter = !this.showRoleFilter;
    this.showStatusFilter = false;
    this.showAreaFilter = false;
  }

  toggleStatusFilter(): void {
    this.showStatusFilter = !this.showStatusFilter;
    this.showRoleFilter = false;
    this.showAreaFilter = false;
  }

  toggleAreaFilter(): void {
    this.showAreaFilter = !this.showAreaFilter;
    this.showRoleFilter = false;
    this.showStatusFilter = false;
  }

  closeAllFilters(): void {
    this.showRoleFilter = false;
    this.showStatusFilter = false;
    this.showAreaFilter = false;
  }

  selectRole(roleId: string): void {
    this.selectedRole = roleId;
    this.selectedRoleLabel = roleId ? this.roles.find(r => r.id?.toString() === roleId)?.name || '' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectStatus(status: string): void {
    this.selectedStatus = status;
    this.selectedStatusLabel = status === 'true' ? 'Activo' : status === 'false' ? 'Inactivo' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  selectArea(areaId: string): void {
    this.selectedArea = areaId;
    this.selectedAreaLabel = areaId ? this.areas.find(a => a.id?.toString() === areaId)?.name || '' : '';
    this.closeAllFilters();
    this.onFilterChange();
  }

  goBackOrDefault(): void {
    this.router.navigate(['/usuarios']);
  }

  loadUsers(): void {
    if (this.isLoading) return; // Evitar cargas duplicadas
    
    this.isLoading = true;
    this.loadingService.show('Cargando usuarios...');
    this.userService.getAllUsers().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.users = response.data || [];
        this.totalCount = this.users.length;
        this.currentPage = 1;
        this.pageSize = 5;
        this.applyUnifiedFilters();
        this.loadingService.hide();
        this.isLoading = false;
        
        // Forzar detección de cambios después de cargar datos
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      },
      error: (error: any) => {
        console.error('Error al cargar usuarios:', error);
        this.toastService.error('Error al cargar los usuarios');
        this.loadingService.hide();
        this.isLoading = false;
      }
    });
  }

  loadRoles(): void {
    this.roleService.getAllRoles().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.roles = response.data || [];
      },
      error: (error: any) => {
        console.error('Error al cargar roles:', error);
      }
    });
  }

  loadAreas(): void {
    this.areaService.getVisibleAreas().pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.areas = response.data || [];
      },
      error: (error: any) => {
        console.error('Error al cargar áreas:', error);
      }
    });
  }

  updateDisplayedUsers(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayedUsers = this.filteredUsers.slice(startIndex, endIndex);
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
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = !this.searchTerm ||
        user.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.username?.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesRole = !this.selectedRole ||
        user.role?.id?.toString() === this.selectedRole;

      const matchesStatus = !this.selectedStatus ||
        user.isActive.toString() === this.selectedStatus;

      const matchesArea = !this.selectedArea ||
        user.userAreas?.some(ua => ua.area?.id?.toString() === this.selectedArea);

      return matchesSearch && matchesRole && matchesStatus && matchesArea;
    });

    // Actualizar total y configuración de paginación
    this.totalCount = this.filteredUsers.length;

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
    this.displayedUsers = this.filteredUsers.slice(startIndex, endIndex);
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');

    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allUsers = response.data;
        const filteredUsers = allUsers.filter((user: any) => {
          // Aplicar los mismos filtros que en la tabla
          const matchesSearch = !this.searchTerm ||
            user.name?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            user.lastName?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
            user.username?.toLowerCase().includes(this.searchTerm.toLowerCase());

          const matchesRole = !this.selectedRole ||
            user.role?.id?.toString() === this.selectedRole;

          const matchesStatus = !this.selectedStatus ||
            user.isActive.toString() === this.selectedStatus;

          const matchesArea = !this.selectedArea ||
            user.userAreas?.some((ua: any) => ua.area?.id?.toString() === this.selectedArea);

          return matchesSearch && matchesRole && matchesStatus && matchesArea;
        });
        
        // Crear PDF usando jsPDF con import dinámico
        import('jspdf').then(({ jsPDF }) => {
          import('jspdf-autotable').then((autoTable) => {
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Usuarios', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

            autoTable.default(doc, {
              head: [['#', 'Nombre Completo', 'Email', 'Rol', 'Estado']],
              body: filteredUsers.map((user: any, index: number) => [
            index + 1,
                `${user.name || ''} ${user.lastName || ''}`,
                user.email || '',
            user.role?.name || 'Sin rol',
            user.isActive ? 'Activo' : 'Inactivo'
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

        doc.save('usuarios.pdf');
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
    this.loadingService.show('Exportando usuarios...');
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        const allUsers = response.data;
        const excelData = allUsers.map((user: any, index: number) => [
          index + 1,
          `${user.name || ''} ${user.lastName || ''}`,
          user.email || '',
          user.username || '',
          user.role?.name || 'Sin rol',
          user.isActive ? 'Activo' : 'Inactivo'
        ]);

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Usuarios');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre Completo
          { wch: 30 },  // Email
          { wch: 20 },  // Username
          { wch: 15 },  // Rol
          { wch: 10 }   // Estado
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'usuarios.xlsx');
        this.loadingService.hide();
        this.toastService.success('Excel descargado correctamente');
      },
      error: (error: any) => {
        this.loadingService.hide();
        this.toastService.error('Error al exportar usuarios');
      }
    });
  }

  openDeleteModal(id: number): void {
    this.userIdToDelete = id;
  }

  onConfirmDelete(): void {
    if (!this.userIdToDelete) return;

    
    this.userService.deleteUser(this.userIdToDelete).subscribe({
      next: (response: any) => {
        this.toastService.success('Usuario eliminado correctamente');

        // Remover el usuario de la lista local
        this.users = this.users.filter(user => user.id !== this.userIdToDelete);
        this.filteredUsers = this.filteredUsers.filter(user => user.id !== this.userIdToDelete);

        // Actualizar los usuarios mostrados
        this.updateDisplayedUsers();

        // Si la página actual está vacía y no es la primera, ir a la página anterior
        if (this.displayedUsers.length === 0 && this.currentPage > 1) {
          this.currentPage--;
          this.updateDisplayedUsers();
        }

        // Actualizar el contador total
        this.totalCount = Math.max(0, this.totalCount - 1);
      },
      error: (error: any) => {
        console.error('Error al eliminar usuario:', error);

        let errorMessage = 'Error al eliminar usuario';
        if (error.status === 403) {
          errorMessage = 'No tienes permisos para eliminar usuarios';
        } else if (error.status === 404) {
          errorMessage = 'Usuario no encontrado';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }

        this.toastService.error(errorMessage);
      }
    });
  }

  // Métodos para filtros activos y chips
  hasActiveFilters(): boolean {
    return !!(this.selectedRole || this.selectedStatus || this.selectedArea);
  }

  clearAllFilters(): void {
    this.selectedRole = '';
    this.selectedStatus = '';
    this.selectedArea = '';
    this.selectedRoleLabel = '';
    this.selectedStatusLabel = '';
    this.selectedAreaLabel = '';
    this.closeAllFilters();
    this.applyUnifiedFilters();
  }

  getAllAreasText(userAreas: any[]): string {
    if (!userAreas || userAreas.length === 0) {
      return 'Sin áreas asignadas';
    }
    
    const areaNames = userAreas
      .map(ua => ua.area?.name)
      .filter(name => name)
      .join(', ');
    
    return areaNames || 'Áreas sin nombre';
  }
}
