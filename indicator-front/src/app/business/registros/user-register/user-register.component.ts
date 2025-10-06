import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {Router} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {RegisterUserService} from '../../../core/services/register-user.service';
import {CreateActivationRequestDto} from '../../../core/models/user.model';
import {ToastService} from '../../../core/services/toast.service';
import {LoadingService} from '../../../core/services/loading.service';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-user-register',
  imports: [
    ReactiveFormsModule,
    NgClass,
    NgSelectModule
  ],
  templateUrl: './user-register.component.html',
  styleUrl: './user-register.component.css'
})
export class UserRegisterComponent implements OnInit {

  private readonly activationServices = inject(RegisterUserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly router = inject(Router);
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];

  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    roleId: new FormControl('', Validators.required),
    areaId: new FormControl('', Validators.required),
  });

  get isFormInvalid(): boolean {
    return this.form.invalid;
  }

  ngOnInit() {
    this.loadRoles();
    this.loadAreas();
  }

  goBack(): void {
    this.location.back();
  }

  onSubmit(): void {
    if (this.form.valid) {
      

      const createData: CreateActivationRequestDto = {
        name: this.form.value.name,
        lastName: this.form.value.lastName,
        email: this.form.value.email,
        roleId: Number(this.form.value.roleId),
        areaId: Number(this.form.value.areaId)
      };

      this.activationServices.registerUser(createData).subscribe({
        next: (response) => {
          
          this.toastService.success('Registro creado exitosamente.');
          this.form.reset();

          setTimeout(() => {
            this.router.navigate(['/registros']);
          }, 2000);
        },
        error: (error) => {
          
          this.toastService.error(error.error?.message || 'Error al crear el registro.');
          console.error('Error de registro:', error);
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

  private loadRoles(): void {
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar los roles');
      }
    });
  }

  loadAreas(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar las áreas');
      }
    });
  }
}
