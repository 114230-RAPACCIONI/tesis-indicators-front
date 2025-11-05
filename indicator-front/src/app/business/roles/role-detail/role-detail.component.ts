import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators, FormsModule} from "@angular/forms";
import {RoleService} from '../../../core/services/role.service';
import {PermissionService} from '../../../core/services/permission.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {RoleUpdateDto} from '../../../core/models/role.model';
import {PermissionDto} from '../../../core/models/permission.model';
import {Location, NgClass, CommonModule} from '@angular/common';
import {ToastService} from '../../../core/services/toast.service';
import {LoadingService} from '../../../core/services/loading.service';
import {catchError, forkJoin, of} from 'rxjs';

@Component({
  selector: 'app-role-detail',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    RouterLink,
    CommonModule,
    NgClass
  ],
  templateUrl: './role-detail.component.html',
  styleUrl: './role-detail.component.css'
})
export class RoleDetailComponent implements OnInit {
  private readonly roleService = inject(RoleService);
  private readonly permissionService = inject(PermissionService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  roleId: number = 0;
  activeTab: 'info' | 'permissions' = 'info';
  
  // Información del rol
  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
  });

  // Permisos
  allPermissions: PermissionDto[] = [];
  rolePermissions: PermissionDto[] = [];
  selectedPermissionIds: Set<number> = new Set();
  categories: string[] = [];
  selectedCategory: string = 'all';
  searchText: string = '';

  ngOnInit(): void {
    this.roleId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.roleId) {
      this.loadRoleData(this.roleId);
      this.loadPermissions();
    }
  }

  private loadRoleData(roleId: number) {
    this.roleService.getRoleById(roleId).subscribe({
      next: (response) => {
        const role = response.data;
        this.form.patchValue({
          name: role.name,
        });
        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar el rol', err);
        this.toastService.error('Error al cargar el rol');
      }
    });
  }

  private loadPermissions() {
    this.loadingService.show();
    
    forkJoin({
      all: this.permissionService.getAllPermissions().pipe(
        catchError(err => {
          console.error('Error al cargar todos los permisos:', err);
          return of({ success: false, data: [] } as any);
        })
      ),
      byRole: this.permissionService.getPermissionsByRole(this.roleId).pipe(
        catchError(err => {
          console.error('Error al cargar permisos del rol:', err);
          return of({ success: false, data: [] } as any);
        })
      )
    }).subscribe({
      next: (responses) => {
        this.allPermissions = responses.all.data || [];
        this.rolePermissions = responses.byRole.data || [];
        
        // Extraer categorías únicas
        this.categories = [...new Set(this.allPermissions.map(p => p.category))].sort();
        
        // Marcar permisos seleccionados
        this.selectedPermissionIds = new Set(this.rolePermissions.map(p => p.id!));
        
        this.loadingService.hide();
      },
      error: (err) => {
        console.error('Error al cargar permisos:', err);
        this.toastService.error('Error al cargar los permisos');
        this.loadingService.hide();
      }
    });
  }

  get filteredPermissions(): PermissionDto[] {
    let filtered = this.allPermissions;
    
    // Filtrar por categoría
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === this.selectedCategory);
    }
    
    // Filtrar por búsqueda
    if (this.searchText.trim()) {
      const search = this.searchText.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(search) ||
        p.description?.toLowerCase().includes(search) ||
        p.resource.toLowerCase().includes(search) ||
        p.action.toLowerCase().includes(search) ||
        p.permissionCode.toLowerCase().includes(search)
      );
    }
    
    return filtered;
  }

  togglePermission(permissionId: number | undefined) {
    if (!permissionId) return;
    
    if (this.selectedPermissionIds.has(permissionId)) {
      this.selectedPermissionIds.delete(permissionId);
    } else {
      this.selectedPermissionIds.add(permissionId);
    }
  }

  isPermissionSelected(permissionId: number | undefined): boolean {
    if (!permissionId) return false;
    return this.selectedPermissionIds.has(permissionId);
  }

  areAllFilteredSelected(): boolean {
    return this.filteredPermissions.length > 0 && 
           this.filteredPermissions.every(p => this.isPermissionSelected(p.id));
  }

  toggleAllFiltered() {
    const allSelected = this.areAllFilteredSelected();
    this.filteredPermissions.forEach(p => {
      if (p.id) {
        if (allSelected) {
          this.selectedPermissionIds.delete(p.id);
        } else {
          this.selectedPermissionIds.add(p.id);
        }
      }
    });
  }

  savePermissions() {
    const permissionIds = Array.from(this.selectedPermissionIds);
    
    if (permissionIds.length === 0) {
      this.toastService.error('Debe seleccionar al menos un permiso');
      return;
    }

    this.loadingService.show();
    
    this.permissionService.assignPermissionsToRole({
      roleId: this.roleId,
      permissionIds: permissionIds
    }).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.toastService.success('Permisos asignados exitosamente');
          this.loadPermissions(); // Recargar para sincronizar
        } else {
          this.toastService.error(response.message || 'Error al asignar permisos');
        }
      },
      error: (err) => {
        this.loadingService.hide();
        console.error('Error al asignar permisos:', err);
        this.toastService.error(err.error?.message || 'Error al asignar permisos');
      }
    });
  }

  removePermission(permissionId: number | undefined) {
    if (!permissionId) return;
    
    if (!confirm('¿Está seguro que desea remover este permiso del rol?')) {
      return;
    }

    this.loadingService.show();
    
    this.permissionService.removePermissionFromRole(this.roleId, permissionId).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.toastService.success('Permiso removido exitosamente');
          this.selectedPermissionIds.delete(permissionId);
          this.loadPermissions(); // Recargar
        } else {
          this.toastService.error(response.message || 'Error al remover permiso');
        }
      },
      error: (err) => {
        this.loadingService.hide();
        console.error('Error al remover permiso:', err);
        this.toastService.error(err.error?.message || 'Error al remover permiso');
      }
    });
  }

  setActiveTab(tab: 'info' | 'permissions') {
    this.activeTab = tab;
    if (tab === 'permissions') {
      this.loadPermissions();
    }
  }

  goBackOrDefault(defaultRoute: string = '/roles') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }
}
