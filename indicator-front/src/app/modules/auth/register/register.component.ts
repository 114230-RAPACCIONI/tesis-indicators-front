import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {AuthService} from '../../../core/services/auth.service';
import {RoleService} from '../../../core/services/role.service';
import {RoleDto} from '../../../core/models/role.model';
import {RegisterDto} from '../../../core/models/auth.model';
import {Gender} from '../../../core/models/user.model';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit{

  private readonly authService = inject(AuthService);
  private readonly roleService = inject(RoleService);
  private readonly router = inject(Router);

  roles: RoleDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';


  registerForm: FormGroup = new FormGroup({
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
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const registerData: RegisterDto = {
        name: this.registerForm.value.name,
        lastName: this.registerForm.value.lastName,
        email: this.registerForm.value.email,
        password: this.registerForm.value.password,
        phoneNumber: this.registerForm.value.phoneNumber,
        dni: this.registerForm.value.dni,
        gender: this.registerForm.value.gender as Gender,
        birthDate: this.registerForm.value.birthDate || null,
        roleId: this.registerForm.value.roleId
      };

      this.authService.register(registerData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Registro exitoso. Ahora puedes iniciar sesión.';
          this.registerForm.reset();

          console.log('Respuesta de registro:', response);

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al registrarse. Intenta nuevamente.';
          console.error('Error de registro:', error);
        }
      });
    } else {
      this.markFormGroupTouched(this.registerForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  getFormControlError(controlName: string): string {
    const control = this.registerForm.get(controlName);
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

  // getGenderOptions() {
  //   return Object.values(Gender).map(value => ({
  //     value: value,
  //     label: this.getGenderLabel(value)
  //   }));
  // }
  //
  // private getGenderLabel(gender: Gender): string {
  //   switch (gender) {
  //     case Gender.MALE:
  //       return 'Masculino';
  //     case Gender.FEMALE:
  //       return 'Femenino';
  //     case Gender.OTHER:
  //       return 'Otro';
  //     default:
  //       return '';
  //   }
  // }

}
