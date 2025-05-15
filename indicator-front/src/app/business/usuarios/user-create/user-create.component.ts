import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {Router} from "@angular/router";
import {RoleService} from '../../../core/services/role.service';
import {RoleDto} from '../../../core/models/role.model';
import {Gender, UserCreateDto} from '../../../core/models/user.model';
import {UserService} from '../../../core/services/user.service';

@Component({
  selector: 'app-user-create',
    imports: [
        ReactiveFormsModule
    ],
  templateUrl: './user-create.component.html',
  styleUrl: './user-create.component.css'
})
export class UserCreateComponent implements OnInit{

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  // private readonly router = inject(Router);

  roles: RoleDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  createForm: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    phoneNumber: new FormControl('', Validators.required),
    dni: new FormControl('', [Validators.required, Validators.minLength(8)]),
    gender: new FormControl('', Validators.required),
    birthDate: new FormControl(''),
    roleId: new FormControl('', Validators.required),
  });

  ngOnInit() {
    this.loadRoles();
  }

  onSubmit(): void {
    if (this.createForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const createData: UserCreateDto = {
        name: this.createForm.value.name,
        lastName: this.createForm.value.lastName,
        email: this.createForm.value.email,
        password: this.createForm.value.password,
        phoneNumber: this.createForm.value.phoneNumber,
        dni: this.createForm.value.dni,
        gender: this.createForm.value.gender as Gender,
        birthDate: this.createForm.value.birthDate || null,
        roleId: this.createForm.value.roleId
      };

      this.userService.createUser(createData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Usuario creado exitosamente.';
          this.createForm.reset();

          console.log('Respuesta del registro:', response);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al crear el usuario.';
          console.error('Error de registro:', error);
        }
      });
    } else {
      this.markFormGroupTouched(this.createForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  getFormControlError(controlName: string): string {
    const control = this.createForm.get(controlName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${controlName} es requerido`;
      }
      if (control.errors['minlength']) {
        return `${controlName} debe tener al menos ${control.errors['minlength'].requiredLength} caracteres`;
      }
      if (control.errors['email']) {
        return 'Email inválido';
      }
    }
    return '';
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

  getGenderOptions() {
    return Object.values(Gender).map(value => ({
      value: value,
      label: this.getGenderLabel(value)
    }));
  }

  private getGenderLabel(gender: Gender): string {
    switch (gender) {
      case Gender.MALE:
        return 'Masculino';
      case Gender.FEMALE:
        return 'Femenino';
      case Gender.OTHER:
        return 'Otro';
      default:
        return '';
    }
  }
}
