import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Location } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/models/user.model';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { LoadingService } from '../../../core/services/loading.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmModalComponent, ConfirmModalConfig } from '../../../shared/components/confirm-modal/confirm-modal.component';
import { TableFilterComponent, FilterConfig } from '../../../shared/components/table-filter/table-filter.component';
import * as XLSX from 'xlsx';
import { debounceTime } from 'rxjs/operators';

declare var bootstrap: any;
declare var jsPDF: any;
declare var autoTable: any;

@Component({
  selector: 'app-user-list',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    BadgeComponent,
    HasPermissionDirective,
    ConfirmModalComponent,
    TableFilterComponent
  ],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  users: UserDto[] = [];
  userIdToDelete?: number;
  confirmModal: any;
  filteredUsers: UserDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;
  allUsers: any[] = [];
  totalItems = 0;

  // Configuración del modal de confirmación
  modalConfig: ConfirmModalConfig = {
    title: '¿Desactivar usuario?',
    message: 'El usuario será desactivado y no podrá acceder al sistema. Esta acción se puede revertir desde el panel de administración.',
    confirmText: 'Desactivar',
    cancelText: 'Cancelar',
    confirmIcon: 'bi-person-x',
    cancelIcon: 'bi-x-circle',
    type: 'danger'
  };

  // Configuración del filtro
  filterConfig: FilterConfig = {
    placeholder: 'Buscar usuario...',
    fields: ['name', 'lastName', 'email', 'username'],
    debounceTime: 300,
    showFilterButton: true
  };

  ngOnInit(): void {
    this.loadUsers();
    this.loadAllUsers();

    // Suscribirse a cambios en el término de búsqueda
    this.searchTerm.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(searchValue => {
      if (searchValue && searchValue.trim()) {
        this.filterUsers(searchValue);
      } else {
        this.loadUsers();
      }
    });
  }

  goBackOrDefault(defaultRoute: string = '/usuarios') {
    this.location.back();
  }

  changePage(page: number) {
    this.currentPage = page;
    this.loadUsers();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  loadUsers(): void {
    this.loadingService.show('Cargando usuarios...');
    this.userService.getPagedUsers(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        this.users = response.items || response.Items || [];
        this.filteredUsers = [...this.users];
        this.totalCount = response.totalCount || response.TotalCount || this.users.length;
        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar usuarios:', error);
        this.toastService.error('Error al cargar los usuarios');
        this.loadingService.hide();
      }
    });
  }

  loadAllUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.allUsers = response.data || response.Data || [];
        this.totalItems = this.allUsers.length;
      },
      error: (error: any) => {
        console.error('Error al cargar todos los usuarios:', error);
      }
    });
  }

  filterUsers(searchTerm: string): void {
    this.loadingService.show('Buscando usuarios...');
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.users = response.data || response.Data || [];
        this.filteredUsers = this.users.filter(user =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.username.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.totalCount = this.filteredUsers.length;
        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al buscar usuarios:', error);
        this.toastService.error('Error al buscar usuarios');
        this.loadingService.hide();
      }
    });
  }

  onFilterChange(searchValue: string): void {
    if (searchValue && searchValue.trim()) {
      this.filterUsers(searchValue);
    } else {
      this.loadUsers();
    }
  }

  onFilterButtonClick(): void {
    // El filtro ya se aplica automáticamente con debounce
    // Este método se puede usar para acciones adicionales si es necesario
    console.log('Botón de filtrar clickeado');
  }

  openDeleteModal(userId: number) {
    this.userIdToDelete = userId;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }
  }

  onConfirmDelete() {
    if (!this.userIdToDelete) return;

    this.userService.updateUserStatus(this.userIdToDelete, false).subscribe({
      next: () => {
        this.loadUsers();
        this.toastService.success('El usuario fue desactivado correctamente');
        this.confirmModal.hide();
      },
      error: () => {
        this.toastService.error('Error al desactivar el usuario');
        this.confirmModal.hide();
      }
    });
  }

  confirmDelete() {
    this.onConfirmDelete();
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');

    this.userService.getAllUsers().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allUsers = response.data;
        const filteredUsers = allUsers.filter((user: any) => {
          const searchTerm = this.searchTerm.value?.toLowerCase() || '';
          return user.name.toLowerCase().includes(searchTerm) ||
                 user.lastName.toLowerCase().includes(searchTerm) ||
                 user.email.toLowerCase().includes(searchTerm) ||
                 user.username.toLowerCase().includes(searchTerm);
        });

        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Usuarios', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

        autoTable(doc, {
          head: [['#', 'Nombre', 'Apellido', 'Email', 'Usuario', 'Rol', 'Áreas', 'Estado']],
          body: allUsers.map((user: any, index: any) => [
            index + 1,
            user.name,
            user.lastName,
            user.email,
            user.username,
            user.role?.name || 'Sin rol',
            user.userAreas?.map((ua: any) => ua.area.name).join(', ') || 'Sin áreas',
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
    this.loadingService.show('Exportando a Excel...');
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        const allUsers = response.data;
        const excelData = allUsers.map((user: any, index: number) => [
          index + 1,
          user.name || '',
          user.lastName || '',
          user.email || '',
          user.role?.name || 'Sin rol',
          user.isActive ? 'Activo' : 'Inactivo',
          user.userAreas?.map((ua: any) => ua.area?.name).join(', ') || 'Sin áreas'
        ]);

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Usuarios');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 30 },  // Nombre Completo
          { wch: 25 },  // Email
          { wch: 15 },  // Rol
          { wch: 40 },  // Áreas
          { wch: 10 }   // Estado
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'usuarios.xlsx');
        this.toastService.success('Excel descargado correctamente');
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar usuarios');
        this.loadingService.hide();
      }
    });
  }

  exportToCSV(): void {
    this.loadingService.show('Exportando a CSV...');
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        const allUsers = response.data;
        const excelData = allUsers.map((user: any, index: number) => ({
          'N°': index + 1,
          'Nombre': user.name || '',
          'Apellido': user.lastName || '',
          'Email': user.email || '',
          'Rol': user.role?.name || 'Sin rol',
          'Estado': user.isActive ? 'Activo' : 'Inactivo',
          'Áreas': user.userAreas?.map((ua: any) => ua.area?.name).join(', ') || 'Sin áreas'
        }));

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Usuarios');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 30 },  // Nombre Completo
          { wch: 25 },  // Email
          { wch: 15 },  // Rol
          { wch: 40 },  // Áreas
          { wch: 10 }   // Estado
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'usuarios.csv');
        this.toastService.success('CSV descargado correctamente');
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar usuarios');
        this.loadingService.hide();
      }
    });
  }
}
