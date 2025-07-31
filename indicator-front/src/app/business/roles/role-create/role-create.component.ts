import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RoleCreateDto } from '../../../core/models/role.model';
import { RoleService } from '../../../core/services/role.service';
import { Location, NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-role-create',
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './role-create.component.html',
  styleUrl: './role-create.component.css'
})
export class RoleCreateComponent {

  private readonly roleService = inject(RoleService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
  });

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Creando rol...');

      const createData: RoleCreateDto = {
        name: this.form.value.name,
      };

      this.roleService.createRole(createData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Rol creado exitosamente');
          this.form.reset();

          setTimeout(() => {
            this.router.navigate(['/roles']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al crear el rol');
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

  goBackOrDefault(defaultRoute: string = '/roles') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }
} 