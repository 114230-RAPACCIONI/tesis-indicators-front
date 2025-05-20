import {Component, inject, OnInit} from '@angular/core';
import {UserService} from '../../../core/services/user.service';
import {UserDto} from '../../../core/models/user.model';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {NgClass, NgStyle} from '@angular/common';
import {RouterLink} from '@angular/router';
import {NgxPaginationModule} from 'ngx-pagination';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {saveAs} from 'file-saver';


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

  users: UserDto[] = [];
  errorMessage = '';
  filteredUsers: UserDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  itemsPerPage = 5;

  ngOnInit(): void {
    this.loadUsers();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterUsers(term || '');
    })
  }

  loadUsers(): void {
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
        console.error('Error al cargar roles:', error);
        this.errorMessage = 'Error al cargar los roles disponibles';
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

  downloadPDF(): void {
    const doc = new jsPDF();

    autoTable(doc, {
      head: [['Nombre', 'Email', 'Rol', 'Activo']],
      body: this.filteredUsers.map(user => [
        `${user.name} ${user.lastName}`,
        user.email,
        user.role.name,
        user.isActive ? 'Sí' : 'No'
      ]),
      startY: 10
    });

    doc.save('usuarios.pdf');
  }

  downloadExcel(): void {
    const data = this.filteredUsers.map(user => ({
      Nombre: `${user.name} ${user.lastName}`,
      Email: user.email,
      Rol: user.role.name,
      Activo: user.isActive ? 'Sí' : 'No'
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Usuarios');

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'usuarios.xlsx'); // ✅
  }

}
