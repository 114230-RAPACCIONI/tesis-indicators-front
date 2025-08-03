import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {Router, RouterLink} from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/models/user.model';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-user-select-for-assign',
  templateUrl: './user-select-for-assign.component.html',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BadgeComponent,
    RouterLink
  ]
})
export class UserSelectForAssignComponent implements OnInit {
  users: UserDto[] = [];
  filteredUsers: UserDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;
  loading = false;

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.setupSearch();
  }

  private loadUsers(): void {
    this.loading = true;
    const searchTerm = this.searchTerm.value || undefined;
    this.userService.getPagedUsers(this.currentPage, this.pageSize, searchTerm).subscribe({
      next: (response) => {
        this.users = response.items;
        this.totalCount = response.totalCount;
        this.filteredUsers = this.users;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.loading = false;
      }
    });
  }

  private setupSearch(): void {
    this.searchTerm.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(term => {
      // Resetear a la primera página cuando se busca
      this.currentPage = 1;
      this.loadUsers();
    });
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.loadUsers();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  goBack(): void {
    this.router.navigate(['/usuarios']);
  }
}
