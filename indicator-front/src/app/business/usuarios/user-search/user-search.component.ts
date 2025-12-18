import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import {CommonModule, Location} from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { UserDto } from '../../../core/models/user.model';
import { ToastService } from '../../../core/services/toast.service';
import {BadgeComponent} from '../../../shared/components/badges/badges.component';
import {Router, RouterLink} from '@angular/router';
import { LoadingService } from '../../../core/services/loading.service';
import {environment} from '../../../../environmets/environment';

@Component({
  selector: 'app-user-search',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, BadgeComponent],
  templateUrl: './user-search.component.html',
  styleUrl: './user-search.component.css'
})
export class UserSearchComponent {
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  searchForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  user: UserDto | null = null;
  isLoading = false;
  searched = false;

  onSearch(): void {
    if (this.searchForm.valid) {

      this.user = null;
      this.searched = false;

      const email = this.searchForm.get('email')?.value;

      this.userService.getUserByEmail(email!).subscribe({
        next: (response) => {

          if (response.success && response.data) {
            this.user = response.data;
            this.searched = true;
            this.toastService.success('Usuario encontrado exitosamente');
          } else {
            this.searched = true;
            this.toastService.warning('No se encontró el usuario');
          }
        },
        error: (error) => {

          this.searched = true;
          console.error('Error al buscar usuario:', error);
        }
      });
    }
  }

  goBackOrDefault(defaultRoute: string = '/usuarios') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  /**
   * Construye la URL completa de la imagen de perfil
   */
  getProfileImageUrl(): string {
    if (!this.user?.profilePicturePath) {
      return '';
    }

    const imagePath = this.user.profilePicturePath;

    // Si ya es una URL completa (http/https), retornarla directamente
    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    // Construir la URL completa usando el baseUrl del API
    const baseUrl = environment.apiUrl || environment.indicatorApiUrl.replace('/api', '');
    const cleanPath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;

    return `${baseUrl}/${cleanPath}`;
  }
}
