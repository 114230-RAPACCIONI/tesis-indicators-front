import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {UserService} from '../../../core/services/user.service';
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {Gender, UserUpdateDto} from '../../../core/models/user.model';
import {DatePipe, Location, NgClass} from '@angular/common';
import {ActivatedRoute} from '@angular/router';

@Component({
  selector: 'app-user-update',
  imports: [
    ReactiveFormsModule,
    NgClass,
  ],
  templateUrl: './user-update.component.html',
  styleUrl: './user-update.component.css'
})
export class UserUpdateComponent implements OnInit {

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly route = inject(ActivatedRoute)
  private location = inject(Location);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  userId: number = 0;

  updateForm: FormGroup = new FormGroup({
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

  goBack(): void {
    this.location.back();
  }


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
        console.error('Error al cargar el usuario', err);
      }
    });
  }

  onSubmit(): void {
    if (this.updateForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const updateData: UserUpdateDto = {
        name: this.updateForm.value.name,
        lastName: this.updateForm.value.lastName,
        email: this.updateForm.value.email,
        phoneNumber: this.updateForm.value.phoneNumber,
        dni: this.updateForm.value.dni,
        gender: Number(this.updateForm.value.gender),
        birthDate: this.updateForm.value.birthDate || null,
        roleId: Number(this.updateForm.value.roleId),
        areaIds: this.updateForm.value.areaIds ? [Number(this.updateForm.value.areaIds)] : [],
        isActive: true
      };

      this.userService.updateUser(this.userId, updateData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Usuario actualizado exitosamente.';
          console.log('Respuesta:', response);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al actualizar el usuario.';
          console.error('Error:', error);
        }
      });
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
      {value: Gender.MALE, label: 'Masculino'},
      {value: Gender.FEMALE, label: 'Femenino'},
      {value: Gender.OTHER, label: 'Otro'}
    ];
  }

}
