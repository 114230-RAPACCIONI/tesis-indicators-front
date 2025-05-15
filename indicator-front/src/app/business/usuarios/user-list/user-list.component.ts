import {Component, inject, OnInit} from '@angular/core';
import {UserService} from '../../../core/services/user.service';
import {UserDto} from '../../../core/models/user.model';
import {FormControl, ReactiveFormsModule} from '@angular/forms';
import {NgClass} from '@angular/common';
import {RouterLink} from '@angular/router';
import {NgxPaginationModule} from 'ngx-pagination';

@Component({
  selector: 'app-user-list',
  imports: [
    NgClass,
    RouterLink,
    ReactiveFormsModule,
    NgxPaginationModule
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
}
