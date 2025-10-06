import {Component, inject} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router, RouterLink} from '@angular/router';
import {NgClass} from '@angular/common';
import {AuthService} from '../../../core/services/auth.service';
import {LoginDto} from '../../../core/models/auth.model';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    NgClass
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  isLoading = false;
  loginError: string | null = null;
  submitted = false;
  showPassword = false;

  // Referencia al input de contraseña para accesibilidad
  passwordInput: HTMLInputElement | null = null;

  form: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  // Metodo para alternar la visibilidad de la contraseña
  togglePasswordVisibility(input: HTMLInputElement) {
    this.showPassword = !this.showPassword;
    this.passwordInput = input;
    setTimeout(() => input.focus(), 0); // Mantener el foco
  }

  // Limpiar error al escribir
  onInputChange() {
    if (this.loginError) this.loginError = null;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.form.valid && !this.isLoading) {
      this.isLoading = true;
      this.loginError = null;

      const loginData: LoginDto = {
        email: this.form.value.email,
        password: this.form.value.password
      };

      this.authService.login(loginData).subscribe({
        next: (response) => {
          this.isLoading = false;

          // Guardar el token y usuario en localStorage
          if (response.success && response.data) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Redirigir a la página principal o dashboard
            this.router.navigate(['/dashboard']);
          } else {
            this.loginError = response.message || 'Credenciales incorrectas. Intenta nuevamente.';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.loginError = error.error?.message || 'Credenciales incorrectas. Intenta nuevamente.';
        }
      });
    }
  }

  clearLoginError(): void {
    this.loginError = null;
  }

}
