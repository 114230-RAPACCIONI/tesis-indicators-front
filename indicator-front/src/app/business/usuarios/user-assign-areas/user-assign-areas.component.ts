import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../core/services/user.service';
import { AreaService } from '../../../core/services/area.service';
import { UserDto, AssignUserAreasRequest } from '../../../core/models/user.model';
import { AreaDto } from '../../../core/models/area.model';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-user-assign-areas',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-assign-areas.component.html',
  styleUrl: './user-assign-areas.component.css'
})
export class UserAssignAreasComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);

  assignForm = new FormGroup({
    userId: new FormControl('', Validators.required)
  });

  users: UserDto[] = [];
  areas: AreaDto[] = [];
  selectedAreas: number[] = [];
  selectedUser: UserDto | null = null;
  isLoading = false;
  submitted = false;

  ngOnInit(): void {
    this.loadUsers();
    this.loadAreas();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.users = response.data;
        }
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
      }
    });
  }

  loadAreas(): void {
    this.areaService.getAreas().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.areas = response.data;
        }
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
      }
    });
  }

  onUserChange(): void {
    const userId = this.assignForm.get('userId')?.value;
    if (userId) {
      this.userService.getUserById(Number(userId)).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.selectedUser = response.data;
            // Pre-seleccionar áreas actuales
            this.selectedAreas = this.selectedUser.userAreas?.map(ua => ua.area.id) || [];
          }
        },
        error: (error) => {
          console.error('Error al cargar usuario:', error);
        }
      });
    } else {
      this.selectedUser = null;
      this.selectedAreas = [];
    }
  }

  onAreaChange(event: any, areaId: number): void {
    if (event.target.checked) {
      if (!this.selectedAreas.includes(areaId)) {
        this.selectedAreas.push(areaId);
      }
    } else {
      this.selectedAreas = this.selectedAreas.filter(id => id !== areaId);
    }
  }

  onAssign(): void {
    this.submitted = true;

    if (this.assignForm.valid && this.selectedAreas.length > 0) {
      this.isLoading = true;

      const userId = this.assignForm.get('userId')?.value;
      if (userId) {
        const request: AssignUserAreasRequest = {
          areaIds: this.selectedAreas
        };

                this.userService.assignAreas(Number(userId), request).subscribe({
          next: (response) => {
            this.isLoading = false;
            if (response.success) {
              this.toastService.success('Áreas asignadas exitosamente');
              this.onUserChange(); // Recargar usuario para mostrar cambios
            } else {
              this.toastService.error('Error al asignar áreas');
            }
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error al asignar áreas:', error);
          }
        });
      }
    }
  }
}
