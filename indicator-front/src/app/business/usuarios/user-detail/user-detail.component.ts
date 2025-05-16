import {Component,  OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {NgForOf} from '@angular/common';

@Component({
  selector: 'app-user-detail',
  imports: [
    ReactiveFormsModule,
    NgForOf
  ],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.css'
})
export class UserDetailComponent  implements OnInit {
  userForm!: FormGroup;
  isEditing = false;
  errorMessage = '';
  successMessage = '';

  genderOptions = [
    { value: 'Male', label: 'Masculino' },
    { value: 'Female', label: 'Femenino' },
    { value: 'Other', label: 'Otro' },
  ];

  // Aquí iría la data que recibís (ejemplo hardcodeado para mostrar)
  userData = {
    name: 'Tomás',
    lastName: 'Rapaccioni',
    email: 'tomas@email.com',
    dni: '12345678',
    phoneNumber: '123456789',
    birthDate: '1990-01-01',
    gender: 'Male',
    isActive: true,
    role: { name: 'Administrador' },
    areas: [
      { id: 1, name: 'Finanzas' },
      { id: 2, name: 'Recursos Humanos' },
    ]
  };

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.userForm = this.fb.group({
      name: [{ value: this.userData.name, disabled: !this.isEditing }, Validators.required],
      lastName: [{ value: this.userData.lastName, disabled: !this.isEditing }, Validators.required],
      email: [{ value: this.userData.email, disabled: !this.isEditing }, [Validators.required, Validators.email]],
      dni: [{ value: this.userData.dni, disabled: !this.isEditing }, [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
      phoneNumber: [{ value: this.userData.phoneNumber, disabled: !this.isEditing }, [Validators.required]],
      birthDate: [{ value: this.userData.birthDate, disabled: !this.isEditing }, Validators.required],
      gender: [{ value: this.userData.gender, disabled: !this.isEditing }, Validators.required],
      isActive: [{ value: this.userData.isActive, disabled: !this.isEditing }],
      role: [{ value: this.userData.role, disabled: true }],
      areas: [{ value: this.userData.areas, disabled: true }],
    });
  }

  enableEdit() {
    this.isEditing = true;
    this.userForm.enable();
    // Deshabilito rol y áreas porque no se editan aquí
    this.userForm.get('role')?.disable();
    this.userForm.get('areas')?.disable();
  }

  cancelEdit() {
    this.isEditing = false;
    this.userForm.reset(this.userData);
    this.userForm.disable();
    this.userForm.get('role')?.disable();
    this.userForm.get('areas')?.disable();
  }

  onSubmit() {
    if (this.userForm.invalid) return;

    // Aquí enviarías la info para actualizar
    console.log('Datos para guardar', this.userForm.value);

    this.successMessage = 'Usuario actualizado correctamente';
    this.isEditing = false;
    this.userForm.disable();
    this.userForm.get('role')?.disable();
    this.userForm.get('areas')?.disable();
  }
}
