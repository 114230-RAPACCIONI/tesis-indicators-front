import {Component, inject, OnInit} from '@angular/core';
import {NgSelectComponent} from "@ng-select/ng-select";
import {FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {Router} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {RegisterUserService} from '../../../core/services/register-user.service';
import {CreateActivationRequestDto, UserCreateDto} from '../../../core/models/user.model';

@Component({
  selector: 'app-user-register',
  imports: [
    ReactiveFormsModule,
    NgClass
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

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    roleId: new FormControl('', Validators.required),
    areaId: new FormControl([], Validators.required),
  });

  ngOnInit() {
    this.loadRoles();
    this.loadAreas();
  }

  goBack(): void {
    this.location.back();
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const createData: CreateActivationRequestDto = {
        name: this.form.value.name,
        lastName: this.form.value.lastName,
        email: this.form.value.email,
        roleId: Number(this.form.value.roleId),
        areaId: Number(this.form.value.areaId)
      };

      this.activationServices.registerUser(createData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Registro creado exitosamente.';
          this.form.reset();

          console.log('Datos enviados:', createData);
          console.log('Respuesta del registro:', response);

          setTimeout(() => {
            this.router.navigate(['/registros']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al crear el registro.';
          console.error('Error de registro:', error);
          console.log('Datos enviados:', createData);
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
    this.roleService.getRoles().subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.roles = response.data;
          this.errorMessage = '';
        } else {
          console.warn('No se encontró data válida:', response);
          this.roles = [];
          this.errorMessage = 'Formato de datos inválido';
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
        this.errorMessage = 'Error al cargar los roles disponibles';
        this.roles = [];
      }
    });
  }

  loadAreas(): void {
    this.areaService.getAreas().subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.areas = response.data;
          this.errorMessage = '';
        } else {
          console.warn('No se encontró data válida:', response);
          this.areas = [];
          this.errorMessage = 'Formato de datos inválido';
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
        this.errorMessage = 'Error al cargar los roles disponibles';
        this.areas = [];
      }
    })
  }




}
