import {Component, inject} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {NgClass} from '@angular/common';
import {AuthService} from '../../../core/services/auth.service';
import {LoginDto} from '../../../core/models/auth.model';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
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
  showLoginPassword = false;
  submitted = false;
  currentYear = new Date().getFullYear();

  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  onSubmit(): void {
    this.submitted = true;

    if (this.loginForm.valid) {
      this.isLoading = true;
      this.loginError = null;

      const loginData: LoginDto = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      };

      this.authService.login(loginData).subscribe({
        next: (response) => {
          this.isLoading = false;

          // Guardar el token y usuario en localStorage
          if (response.success && response.data) {
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));

            // Redirigir a la página principal o dashboard
            this.router.navigate(['/dashboard']); // Ajusta la ruta según tu aplicación
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.loginError = error.error?.message || 'Credenciales incorrectas. Intenta nuevamente.';
          console.error('Error de login:', error);
        }
      });
    }
  }

  hasError(form: FormGroup, controlName: string, errorName: string): boolean {
    const control = form.get(controlName);
    return control !== null && control.errors !== null && errorName in control.errors;
  }

  clearLoginError(): void {
    this.loginError = null;
  }

  toggleLoginPasswordVisibility(): void {
    this.showLoginPassword = !this.showLoginPassword;
  }
}
