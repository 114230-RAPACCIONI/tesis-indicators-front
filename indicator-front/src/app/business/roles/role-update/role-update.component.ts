import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {RoleService} from '../../../core/services/role.service';
import {ActivatedRoute, Router} from '@angular/router';
import {RoleUpdateDto} from '../../../core/models/role.model';
import {Location, NgClass} from '@angular/common';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-role-update',
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './role-update.component.html',
  styleUrl: './role-update.component.css'
})
export class RoleUpdateComponent implements OnInit {
  private readonly roleService = inject(RoleService);
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router)
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  roleId: number = 0;

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
  });

  goBackOrDefault(defaultRoute: string = '/roles') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.roleId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.roleId) {
      this.loadRoleData(this.roleId);
    }
  }

  private loadRoleData(roleId: number) {
    console.log('RoleUpdateComponent - Cargando rol con ID:', roleId);

    this.roleService.getRoleById(roleId).subscribe({
      next: (response) => {
        console.log('RoleUpdateComponent - Respuesta exitosa:', response);
        const role = response.data;
        this.form.patchValue({
          name: role.name,
        });
      },
      error: (err) => {
        console.error('RoleUpdateComponent - Error al cargar rol:', err);
        this.toastService.error('Error al cargar el rol. Verifica la conexión con el servidor.');
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Actualizando rol...');

      const updateData: RoleUpdateDto = {
        name: this.form.value.name,
      };

      this.roleService.updateRole(this.roleId, updateData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Rol actualizado exitosamente.');

          setTimeout(() => {
            this.router.navigate(['/roles']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al actualizar el rol.');
        }
      });
    } else {
      this.markFormGroupTouched(this.form);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
} 