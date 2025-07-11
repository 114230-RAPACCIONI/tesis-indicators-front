import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { CreateActivationRequestDto } from '../../../core/models/user.model';
import { ForgotPasswordDto } from '../../../core/models/auth.model';
import { Router } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.css'
})
export class ForgotPasswordComponent {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  form: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email])
  });

  isLoading = false;

  onSubmit(): void {
    if (this.form.valid) {
      this.isLoading = true;

      const envioEmail: ForgotPasswordDto = {
        email: this.form.value.email,
      };

      this.authService.sendForgotPasswordEmail(envioEmail).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.toastService.success('Se envió un correo con las instrucciones');
          this.form.reset();

          console.log('Datos enviados:', envioEmail);
          console.log('Respuesta del envio:', response);

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);

        },
        error: (error) => {
          this.isLoading = false;
          this.toastService.error(error.error?.message || 'Error al enviar el correo');
          console.error('Error de envio:', error);
          console.log('Datos enviados:', envioEmail);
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
