import { Component, inject, OnInit } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { UserDto, UserDtoHelper } from '../../../core/models/user.model';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { NgxPaginationModule } from 'ngx-pagination';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { ToastService } from '../../../core/services/toast.service';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
declare var bootstrap: any;

@Component({
  selector: 'app-user-list',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    NgxPaginationModule,
    HasPermissionDirective,
    BadgeComponent
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
})
export class UserListComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  users: UserDto[] = [];
  userIdToDelete?: number;
  confirmModal: any;
  filteredUsers: UserDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  ngOnInit(): void {
    this.loadUsers();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterUsers(term || '');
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
    this.userService.getPagedUser(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        console.log('Respuesta del servidor usuarios:', response);
        this.users = response.items;
        this.filteredUsers = this.users;
        this.totalCount = response.totalCount;
      },
      error: (error) => {
        console.error('Error al cargar el usuario:', error);
        this.toastService.error('Error al cargar los usuarios');
        this.users = [];
        this.filteredUsers = [];
      }
    });
  }



  filterUsers(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredUsers = this.users;
      return;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    this.filteredUsers = this.users.filter(users =>
      users.name.toLowerCase().includes(searchTerm) ||
      users.lastName?.toLowerCase().includes(searchTerm) ||
      users.email?.toLowerCase().includes(searchTerm) ||
      users.role.name.toLowerCase().includes(searchTerm) ||
      UserDtoHelper.getUserAreas(users).toLowerCase().includes(searchTerm)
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

    this.userService.getUsers().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allUsers = response.data;
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Usuarios', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

        autoTable(doc, {
          head: [['#', 'Nombre Completo', 'Email', 'Rol', 'Áreas', 'Estado']],
          body: allUsers.map((user, index) => [
            index + 1,
            `${user.name} ${user.lastName || ''}`,
            user.email,
            user.role.name,
            user.userAreas?.map(ua => ua.area.name).join(', ') || 'Sin áreas',
            user.isActive ? 'Activo' : 'Inactivo'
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

        doc.save('usuarios.pdf');
        this.toastService.success('PDF descargado correctamente');
      },
      error: (error) => {
        this.toastService.clear();
        console.error('Error al descargar PDF:', error);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  downloadExcel(): void {
    this.toastService.info('Descargando Excel...');

    this.userService.getUsers().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allUsers = response.data;

        // Preparar datos para Excel
        const excelData = allUsers.map((user, index) => ({
          '#': index + 1,
          'Nombre Completo': `${user.name} ${user.lastName || ''}`,
          'Email': user.email,
          'Rol': user.role.name,
          'Áreas': user.userAreas?.map(ua => ua.area.name).join(', ') || 'Sin áreas',
          'Estado': user.isActive ? 'Activo' : 'Inactivo'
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
        XLSX.writeFile(wb, 'usuarios.xlsx');
        this.toastService.success('Excel descargado correctamente');
      },
      error: (error) => {
        this.toastService.clear();
        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }

}
