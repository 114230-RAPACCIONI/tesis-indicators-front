import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Location} from '@angular/common';
import {UserService} from '../../../core/services/user.service';
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {Gender} from '../../../core/models/enum.model';

@Component({
  selector: 'app-user-detail',
  imports: [
    ReactiveFormsModule,
    RouterLink,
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

  form: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required]),
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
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

        const userAreaIds = user.userAreas ? user.userAreas.map((ua: any) => ua.area.id) : [];


        this.form.patchValue({
          name: user.name,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          dni: user.dni,
          gender: user.gender,
          birthDate: birthDateFormatted,
          roleId: user.role.id,
          areaIds: userAreaIds
        });

        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar usuario', err);
      }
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

}
