import {Component, inject, OnInit} from '@angular/core';
import {RegisterUserService} from '../../../core/services/register-user.service';
import {ActivatedRoute, Router} from '@angular/router';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {CompleteActivationRequestDto, DocumentType, Gender, Shift} from '../../../core/models/user.model';
import {NgSelectComponent} from '@ng-select/ng-select';
import {NgClass} from '@angular/common';

@Component({
  selector: 'app-user-complete',
  imports: [
    NgSelectComponent,
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './user-complete.component.html',
  styleUrl: './user-complete.component.css'
})
export class UserCompleteComponent implements OnInit {

  private readonly registrationService = inject(RegisterUserService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  token!: string;
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  form!: FormGroup;

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token') ?? '';

    this.form = new FormGroup({
      token: new FormControl(this.token, Validators.required),
      newPassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
      username: new FormControl('', Validators.required),
      phoneNumber: new FormControl('', [Validators.required]),
      dni: new FormControl('', Validators.required),
      gender: new FormControl(null, Validators.required),
      birthDate: new FormControl(null),
      documentType: new FormControl(null, Validators.required),
      cuil: new FormControl('', Validators.required),
      hireDate: new FormControl(null, Validators.required),
      terminationDate: new FormControl(null),
      professionalLicense: new FormControl(''),
      shift: new FormControl(null, Validators.required),
      entryTime: new FormControl('', Validators.required),
      exitTime: new FormControl('', Validators.required),
      address: new FormControl(''),
      profilePicturePath: new FormControl(''),
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      const data = this.form.value;
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const birthDateRaw = this.form.value.birthDate;
      const birthDate = birthDateRaw
        ? new Date(birthDateRaw).toISOString().split('T')[0]
        : null;

      const hireDateRaw = this.form.value.hireDate;
      const hireDate = hireDateRaw
        ? new Date(hireDateRaw).toISOString().split('T')[0]
        : null;

      const terminationDateRaw = this.form.value.terminationDate;
      const terminationDate = terminationDateRaw
        ? new Date(terminationDateRaw).toISOString().split('T')[0]
        : null;

      const completeData: CompleteActivationRequestDto = {
        token: this.token,
        newPassword: this.form.value.newPassword,
        username: this.form.value.username,
        phoneNumber: this.form.value.phoneNumber,
        dni: this.form.value.dni,
        gender: Number(this.form.value.gender),
        birthDate: birthDate || undefined,
        documentType: Number(this.form.value.documentType),
        cuil: this.form.value.cuil,
        hireDate: hireDate || undefined,
        terminationDate: terminationDate || undefined,
        professionalLicense: this.form.value.professionalLicense,
        shift: Number(this.form.value.shift),
        entryTime: this.form.value.entryTime,
        exitTime: this.form.value.exitTime,
        address: this.form.value.address,
        profilePicturePath: this.form.value.profilePicturePath,
      };

      this.registrationService.completeRegistration(completeData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Registro completado exitosamente.';
          this.form.reset();

          console.log('Datos enviados:', completeData);
          console.log('Respuesta del servicio:', response);

          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al completar el registro.';
          console.error('Error en el servicio:', error);
          console.log('Datos enviados:', completeData);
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

  getGenderOptions() {
    return [
      { value: Gender.MALE, label: 'Masculino' },
      { value: Gender.FEMALE, label: 'Femenino' },
      { value: Gender.OTHER, label: 'Otro' }
    ];
  }
  getDocumentTypeOptions() {
    return [
      { value: DocumentType.DNI, label: 'Dni' },
      { value: DocumentType.PASAPORTE, label: 'Pasaporte' },
      { value: DocumentType.OTRO, label: 'Otro' }
    ];
  }
  getShiftsOptions() {
    return [
      { value: Shift.MAÑANA, label: 'Mañana' },
      { value: Shift.TARDE, label: 'Tarde' },
      { value: Shift.NOCHE, label: 'Noche' },
      { value: Shift.ROTATIVO, label: 'Rotativo' }
    ];
  }
}
