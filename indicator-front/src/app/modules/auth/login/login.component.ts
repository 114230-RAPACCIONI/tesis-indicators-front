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
    NgClass,
    RouterLink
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


  form: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  onSubmit(): void {
    this.submitted = true;

    if (this.form.valid) {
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
            console.log(loginData);

            // Redirigir a la página principal o dashboard
            this.router.navigate(['/dashboard']);
            console.error('probando de login:', response);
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

  clearLoginError(): void {
    this.loginError = null;
  }

}
