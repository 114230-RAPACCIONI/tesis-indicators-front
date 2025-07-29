import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { UserDto, UserDtoHelper } from '../../../core/models/user.model';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { ToastService } from '../../../core/services/toast.service';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import { LoadingService } from '../../../core/services/loading.service';
declare var bootstrap: any;

@Component({
  selector: 'app-user-list',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    NgxPaginationModule,
    BadgeComponent,
    HasPermissionDirective
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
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

  ngOnInit(): void {
    this.loadUsers();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterUsers(term || '');
    });
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadUsers();
    });
  }

  goBackOrDefault(defaultRoute: string = '/usuarios') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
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
        this.users = response.items;
        this.totalItems = response.totalCount;
        this.filterUsers(''); // Actualiza la tabla siempre
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar usuarios');
        this.loadingService.hide();
      }
    });
  }

  loadAllUsers(): void {
    this.loadingService.show('Cargando todos los usuarios...');
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.allUsers = response.data;
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar todos los usuarios');
        this.loadingService.hide();
      }
    });
  }

  filterUsers(searchTerm: string): void {
    if (!searchTerm || searchTerm.trim() === '') {
      this.filteredUsers = this.users;
      return;
    }
    const term = searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user =>
      user.name.toLowerCase().includes(term) ||
      user.lastName.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term)
    );
  }

  openDeleteModal(userId: number) {
    this.userIdToDelete = userId;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }

  }

  confirmDelete() {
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
