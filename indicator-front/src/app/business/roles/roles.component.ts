import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RoleService, RoleDto, RoleCreateDto, RoleUpdateDto } from '../../core/services/role.service';
import { LoadingService } from '../../core/services/loading.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.css']
})
export class RolesComponent implements OnInit {
  roles: RoleDto[] = [];
  loading = false;
  showCreateForm = false;
  showEditForm = false;
  selectedRole: RoleDto | null = null;
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;
  Math = Math; 

  createRoleForm: FormGroup;
  editRoleForm: FormGroup;

  constructor(
    private roleService: RoleService,
    private loadingService: LoadingService,
    private toastService: ToastService,
    private fb: FormBuilder
  ) {
    this.createRoleForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.maxLength(200)]
    });

    this.editRoleForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.maxLength(200)],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadRoles();
  }

  loadRoles(): void {
    this.loading = true;
    this.loadingService.show();

    this.roleService.getPagedRoles(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.roles = response.items;
        this.totalItems = response.totalCount;
        this.totalPages = Math.ceil(this.totalItems / this.pageSize);
      },
      error: (error) => {
        this.toastService.showError('Error al cargar los roles');
        console.error('Error loading roles:', error);
      },
      complete: () => {
        this.loading = false;
        this.loadingService.hide();
      }
    });
  }

  createRole(): void {
    if (this.createRoleForm.invalid) {
      this.toastService.showError('Por favor complete todos los campos requeridos');
      return;
    }

    const roleData: RoleCreateDto = this.createRoleForm.value;
    this.loadingService.show();

    this.roleService.createRole(roleData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.showSuccess('Rol creado exitosamente');
          this.createRoleForm.reset();
          this.showCreateForm = false;
          this.loadRoles();
        } else {
          this.toastService.showError(response.message || 'Error al crear el rol');
        }
      },
      error: (error) => {
        this.toastService.showError('Error al crear el rol');
        console.error('Error creating role:', error);
      },
      complete: () => {
        this.loadingService.hide();
      }
    });
  }

  editRole(): void {
    if (this.editRoleForm.invalid || !this.selectedRole) {
      this.toastService.showError('Por favor complete todos los campos requeridos');
      return;
    }

    const roleData: RoleUpdateDto = this.editRoleForm.value;
    this.loadingService.show();

    this.roleService.updateRole(this.selectedRole.id, roleData).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.showSuccess('Rol actualizado exitosamente');
          this.editRoleForm.reset();
          this.showEditForm = false;
          this.selectedRole = null;
          this.loadRoles();
        } else {
          this.toastService.showError(response.message || 'Error al actualizar el rol');
        }
      },
      error: (error) => {
        this.toastService.showError('Error al actualizar el rol');
        console.error('Error updating role:', error);
      },
      complete: () => {
        this.loadingService.hide();
      }
    });
  }

  deleteRole(role: RoleDto): void {
    if (confirm(`¿Está seguro de que desea eliminar el rol "${role.name}"?`)) {
      this.loadingService.show();

      this.roleService.deleteRole(role.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toastService.showSuccess('Rol eliminado exitosamente');
            this.loadRoles();
          } else {
            this.toastService.showError(response.message || 'Error al eliminar el rol');
          }
        },
        error: (error) => {
          this.toastService.showError('Error al eliminar el rol');
          console.error('Error deleting role:', error);
        },
        complete: () => {
          this.loadingService.hide();
        }
      });
    }
  }

  openCreateForm(): void {
    this.showCreateForm = true;
    this.showEditForm = false;
    this.createRoleForm.reset();
  }

  openEditForm(role: RoleDto): void {
    this.selectedRole = role;
    this.showEditForm = true;
    this.showCreateForm = false;
    this.editRoleForm.patchValue({
      name: role.name,
      description: role.description,
      isActive: role.isActive
    });
  }

  cancelForm(): void {
    this.showCreateForm = false;
    this.showEditForm = false;
    this.selectedRole = null;
    this.createRoleForm.reset();
    this.editRoleForm.reset();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadRoles();
  }

  getStatusClass(isActive: boolean): string {
    return isActive ? 'badge bg-success' : 'badge bg-danger';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Activo' : 'Inactivo';
  }

  getTotalPages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }
}