import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgClass } from '@angular/common';
import { CreateActivationRequestDto } from '../../../core/models/user.model';
import { ForgotPasswordDto } from '../../../core/models/auth.model';
import {Router, RouterLink} from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  imports: [
    ReactiveFormsModule,
    NgClass,
    RouterLink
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

      this.authService.forgotPassword(envioEmail.email).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          this.toastService.success('Email enviado correctamente. Revisa tu correo.');
          this.form.reset();
          
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error: any) => {
          this.isLoading = false;
          this.toastService.error('Error al enviar el email');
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
