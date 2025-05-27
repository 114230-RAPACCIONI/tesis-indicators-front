import {Component, inject, OnInit} from '@angular/core';
import {UserService} from '../../../core/services/user.service';
import {UserDto, UserDtoHelper} from '../../../core/models/user.model';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {Location, NgClass, NgStyle} from '@angular/common';
import {RouterLink} from '@angular/router';
import {NgxPaginationModule} from 'ngx-pagination';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {saveAs} from 'file-saver';
declare var bootstrap: any;

@Component({
  selector: 'app-user-list',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    NgxPaginationModule,
    NgStyle
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.css'
})
export class UserListComponent implements OnInit {

  private readonly userService = inject(UserService)
  private location = inject(Location);

  users: UserDto[] = [];
  successMessage = '';
  message: string = '';
  errorMessage = '';
  userIdToDelete?: number;
  confirmModal: any;
  filteredUsers: UserDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  ngOnInit(): void {
    this.getAllUsers();
    this.loadUsers();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterUsers(term || '');
    })
  }

  goBack(): void {
    this.location.back();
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
        this.users = response.items;
        this.totalCount = response.totalCount;

        // Mapear cada usuario para obtener sus áreas
        this.users.forEach(user => {
          user.areaNames = UserDtoHelper.getAreaNames(user);
        });

        this.filteredUsers = this.users;
        this.errorMessage = '';
      },
      error: (error) => {
        console.error('Error al cargar el usuario:', error);
        this.errorMessage = 'Error al cargar los usuarios';
        this.users = [];
      }
    });
  }

  getAllUsers(): void {
    this.userService.getUsers().subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.users = response.data;
          this.filteredUsers = response.data;
          this.errorMessage = '';
        } else {
          console.warn('No se encontró data válida:', response);
          this.users = [];
          this.filteredUsers = response.data;
          this.errorMessage = 'Formato de datos inválido';
        }
      },
      error: (error) => {
        console.error('Error al cargar los usuarios:', error);
        this.errorMessage = 'Error al cargar los usuarios disponibles';
        this.users = [];
      }
    })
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
      users.role.name.toLowerCase().includes(searchTerm)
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

    this.userService.deleteUser(this.userIdToDelete).subscribe({
      next: () => {
        this.loadUsers();
        this.successMessage = 'El Usuario se elimino correctamente.';
        this.confirmModal.hide();
        this.message = 'El Usuario se elimino correctamente.';

        setTimeout(() => (
          this.successMessage = 'Error al eliminar el Usuario.')
          , 3000
        );
      },
      error: () => {
        alert('Error al eliminar el Usuario');

        this.confirmModal.hide();
        this.message = 'Error al eliminar el Usuario.';
      }
    });
  }

  downloadPDF(): void {
    this.userService.getUsers().subscribe({
      next: (response) => {
        const allUsers = response.data;
        const doc = new jsPDF();
        autoTable(doc, {
          head: [['Nombre', 'Email', 'Rol', 'Activo',]],
          body: allUsers.map(user => [
            user.name,
            user.email,
            user.role.name,
            user.isActive,
          ]),
          startY: 10
        });
        doc.save('usuarios.pdf');
      },
      error: (error) => {
        console.error('Error al descargar PDF:', error);
      }
    });
  }

  downloadExcel(): void {
    this.userService.getUsers().subscribe({
      next: (response) => {
        const allUser = response.data;

        const data = allUser.map(user => ({
          Nombre: user.name,
          Email: user.email,
          Rol: user.role.name,
          Activo: user.isActive,
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Usuarios');

        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, 'usuarios.xlsx');
      },
      error: (error) => {
        console.error('Error al descargar Excel:', error);
      }
    });
  }

}
