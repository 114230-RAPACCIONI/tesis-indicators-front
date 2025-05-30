import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ChangePasswordDto } from '../../../core/models/auth.model';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.css'
})
export class ChangePasswordComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  token!: string;
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  showCurrentPassword = false;
  showNewPassword = false;
  showConfirmPassword = false;

  form!: FormGroup;

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';

    this.form = new FormGroup({
      token: new FormControl(this.token, Validators.required),
      newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
      confirmPassword: new FormControl('', [Validators.required, Validators.minLength(6)])
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.errorMessage = 'Por favor, completa todos los campos correctamente.';
      return;
    }

    if (this.form.value.newPassword !== this.form.value.confirmPassword) {
      this.errorMessage = 'La nueva contraseña y la confirmación no coinciden.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const data: ChangePasswordDto = {
      token: this.token,
      newPassword: this.form.value.newPassword,
      confirmPassword: this.form.value.confirmPassword
    };

    console.log('Enviando DTO:', data);

    this.authService.changePassword(data).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = 'Contraseña cambiada exitosamente.';
        this.form.reset();

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        console.error('Error al cambiar la contraseña:', err);
        this.errorMessage = err.error?.message || 'Error al cambiar la contraseña.';
      }
    });
  }
}
