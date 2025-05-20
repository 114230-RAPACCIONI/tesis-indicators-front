import {Component, inject, OnInit} from '@angular/core';
import {FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {RoleService} from '../../../core/services/role.service';
import {RoleDto} from '../../../core/models/role.model';
import {Gender, UserCreateDto} from '../../../core/models/user.model';
import {UserService} from '../../../core/services/user.service';
import {NgClass} from '@angular/common';
import {AreaDto} from '../../../core/models/area.model';
import {AreaService} from '../../../core/services/area.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-user-create',
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './user-create.component.html',
  styleUrl: './user-create.component.css'
})
export class UserCreateComponent implements OnInit{

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly router = inject(Router);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  createForm: FormGroup = new FormGroup({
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

    addAreas: new FormArray([]),
  });

  ngOnInit() {
    this.loadRoles();
    this.loadAreas();
  }

  onSubmit(): void {
    if (this.createForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const createData: UserCreateDto = {
        name: this.createForm.value.name,
        lastName: this.createForm.value.lastName,
        email: this.createForm.value.email,
        password: this.createForm.value.password,
        phoneNumber: this.createForm.value.phoneNumber,
        dni: this.createForm.value.dni,
        gender: Number(this.createForm.value.gender),
        birthDate: this.createForm.value.birthDate || null,
        roleId: Number(this.createForm.value.roleId),
        areaIds: this.createForm.value.areaIds ? [Number(this.createForm.value.areaIds)] : [],

      };

      this.userService.createUser(createData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Usuario creado exitosamente.';
          this.createForm.reset();

          console.log('Datos enviados:', createData);
          console.log('Respuesta del registro:', response);

          setTimeout(() => {
            this.router.navigate(['/usuarios']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al crear el usuario.';
          console.error('Error de registro:', error);
          console.log('Datos enviados:', createData);
        }
      });
    } else {
      this.markFormGroupTouched(this.createForm);
    }
  }

  // formulario reactivo
  get additionalAreas() {
    return this.createForm.get('addAreas') as FormArray;
  }

  addAreas() {
    const areasGroup = new FormGroup({
      name: new FormControl('', Validators.required),
    });

    this.additionalAreas.push(areasGroup);
  }

  removeArea(index: number){
    this.additionalAreas.removeAt(index);
  }


  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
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

}
