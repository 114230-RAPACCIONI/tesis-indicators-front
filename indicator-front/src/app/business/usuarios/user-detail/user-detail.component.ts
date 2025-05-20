import {Component, inject, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Location, NgClass, NgForOf} from '@angular/common';
import {UserService} from '../../../core/services/user.service';
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute} from '@angular/router';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {Gender, UserDto, UserUpdateDto} from '../../../core/models/user.model';

@Component({
  selector: 'app-user-detail',
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.css'
})
export class UserDetailComponent  implements OnInit {

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly  route = inject(ActivatedRoute)
  private location = inject(Location);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  userId: number = 0;

  updateForm: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required]),
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    phoneNumber: new FormControl('', Validators.required),
    dni: new FormControl('', [Validators.required, Validators.minLength(8)]),
    gender: new FormControl(null, Validators.required),
    birthDate: new FormControl(''),
    roleId: new FormControl('', Validators.required),
    areaIds: new FormControl([], Validators.required),

  });


  ngOnInit() {
    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.userId) {
      this.loadUserData(this.userId);
    }

    this.loadRoles();
    this.loadAreas();
  }

  loadUserData(id: number): void {
    this.userService.getUserById(id).subscribe({
      next: (response) => {
        const user = response.data;

        const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';

        this.updateForm.patchValue({
          name: user.name,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          dni: user.dni,
          gender: user.gender,
          birthDate: birthDateFormatted,
          roleId: user.role.id,
          areaIds: user.areas?.[0] ?? ''
        });
      },
      error: (err) => {
        console.error('Error al cargar usuario', err);
      }
    });
  }

  onSubmit(): void {
    if (this.updateForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      Number(this.updateForm.value.gender);
      this.updateForm.disable();

    } else {
      this.markFormGroupTouched(this.updateForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  goBack(): void {
    this.location.back();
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

  loadAreas(): void {
    this.areaService.getAreas().subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.areas = response.data;
          this.errorMessage = '';
        } else {
          console.warn('No se encontró data válida:', response);
          this.areas = [];
          this.errorMessage = 'Formato de datos inválido';
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
        this.errorMessage = 'Error al cargar los roles disponibles';
        this.areas = [];
      }
    })
  }

  getGenderOptions() {
    return [
      { value: Gender.MALE, label: 'Masculino' },
      { value: Gender.FEMALE, label: 'Femenino' },
      { value: Gender.OTHER, label: 'Otro' }
    ];
  }

  // userForm!: FormGroup;
  // isEditing = false;
  // errorMessage = '';
  // successMessage = '';
  //
  // genderOptions = [
  //   { value: 'Male', label: 'Masculino' },
  //   { value: 'Female', label: 'Femenino' },
  //   { value: 'Other', label: 'Otro' },
  // ];
  //
  // // Aquí iría la data que recibís (ejemplo hardcodeado para mostrar)
  // userData = {
  //   name: 'Tomás',
  //   lastName: 'Rapaccioni',
  //   email: 'tomas@email.com',
  //   dni: '12345678',
  //   phoneNumber: '123456789',
  //   birthDate: '1990-01-01',
  //   gender: 'Male',
  //   isActive: true,
  //   role: { name: 'Administrador' },
  //   areas: [
  //     { id: 1, name: 'Finanzas' },
  //     { id: 2, name: 'Recursos Humanos' },
  //   ]
  // };
  //
  // constructor(private fb: FormBuilder) {}
  //
  // ngOnInit() {
  //   this.userForm = this.fb.group({
  //     name: [{ value: this.userData.name, disabled: !this.isEditing }, Validators.required],
  //     lastName: [{ value: this.userData.lastName, disabled: !this.isEditing }, Validators.required],
  //     email: [{ value: this.userData.email, disabled: !this.isEditing }, [Validators.required, Validators.email]],
  //     dni: [{ value: this.userData.dni, disabled: !this.isEditing }, [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
  //     phoneNumber: [{ value: this.userData.phoneNumber, disabled: !this.isEditing }, [Validators.required]],
  //     birthDate: [{ value: this.userData.birthDate, disabled: !this.isEditing }, Validators.required],
  //     gender: [{ value: this.userData.gender, disabled: !this.isEditing }, Validators.required],
  //     isActive: [{ value: this.userData.isActive, disabled: !this.isEditing }],
  //     role: [{ value: this.userData.role, disabled: true }],
  //     areas: [{ value: this.userData.areas, disabled: true }],
  //   });
  // }
  //
  // enableEdit() {
  //   this.isEditing = true;
  //   this.userForm.enable();
  //   // Deshabilito rol y áreas porque no se editan aquí
  //   this.userForm.get('role')?.disable();
  //   this.userForm.get('areas')?.disable();
  // }
  //
  // cancelEdit() {
  //   this.isEditing = false;
  //   this.userForm.reset(this.userData);
  //   this.userForm.disable();
  //   this.userForm.get('role')?.disable();
  //   this.userForm.get('areas')?.disable();
  // }
  //
  // onSubmit() {
  //   if (this.userForm.invalid) return;
  //
  //   // Aquí enviarías la info para actualizar
  //   console.log('Datos para guardar', this.userForm.value);
  //
  //   this.successMessage = 'Usuario actualizado correctamente';
  //   this.isEditing = false;
  //   this.userForm.disable();
  //   this.userForm.get('role')?.disable();
  //   this.userForm.get('areas')?.disable();
  // }
}
