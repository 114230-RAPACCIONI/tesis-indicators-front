import {Component, inject, OnInit} from '@angular/core';
import {AreaDto} from '../../core/models/area.model';
import {UserService} from '../../core/services/user.service';
import {RoleService} from '../../core/services/role.service';
import {AreaService} from '../../core/services/area.service';
import {ActivatedRoute} from '@angular/router';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {RoleDto} from '../../core/models/role.model';
import {DatePipe} from '@angular/common';
import {UserDto, UserDtoHelper} from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent  implements OnInit {

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly  route = inject(ActivatedRoute)

  userProfile?: UserDto;
  userDtoHelper = UserDtoHelper;
  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  userId: number = 0;

  form: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required]),
    username: new FormControl('', [Validators.required]),
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    phoneNumber: new FormControl('', []),
    dni: new FormControl('', [Validators.minLength(8)]),
    isActive: new FormControl(true),
    gender: new FormControl(null),
    birthDate: new FormControl(''),
    documentType: new FormControl(null),
    cuil: new FormControl(''),
    hireDate: new FormControl('', Validators.required),
    terminationDate: new FormControl(''),
    professionalLicense: new FormControl(''),
    shift: new FormControl(null),
    entryTime: new FormControl(''),
    exitTime: new FormControl(''),
    address: new FormControl(''),
    profilePicturePath: new FormControl(''),
    roleId: new FormControl('', Validators.required),
    userAreas: new FormControl([], Validators.required)
  });

  ngOnInit() {
    const userJson = localStorage.getItem('user');

    if (userJson) {
      this.userProfile = JSON.parse(userJson);

      if (this.userProfile) {
        this.patchFormWithUser(this.userProfile);
      } else {
        console.warn('Usuario guardado incompleto, cargando desde API');
      }
    } else {
      console.error('No hay usuario logueado en localStorage');
    }

    this.loadRoles();
    this.loadAreas();
  }

  private patchFormWithUser(user: UserDto): void {
    const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';

    console.log('userAreas recibidas:', user.userAreas);
    console.log('Áreas:', this.form.value.userAreas);
    console.log('Nombres de áreas:', UserDtoHelper.getAreaNames(this.form.value));
    const userAreaIds = user.userAreas ? user.userAreas.map((ua: any) => ua.area.id) : [];

    this.form.patchValue({
      id: user.id,
      username: user.username,
      name: user.name,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber ?? '',
      dni: user.dni ?? '',
      isActive: user.isActive,
      gender: user.gender ?? null,
      birthDate: birthDateFormatted,
      documentType: user.documentType ?? null,
      cuil: user.cuil ?? '',
      hireDate: user.hireDate ?? '',
      terminationDate: user.terminationDate ?? '',
      professionalLicense: user.professionalLicense ?? '',
      shift: user.shift ?? null,
      entryTime: user.entryTime?.substring(0, 5) ?? '',
      exitTime: user.exitTime?.substring(0, 5) ?? '',
      address: user.address ?? '',
      profilePicturePath: user.profilePicturePath ?? '',
      roleId: user.role?.id ?? '',
      userAreas: userAreaIds
    });

    this.form.disable();
  }


  getRoleName(roleId: number): string {
    const role = this.roles?.find(r => r.id === roleId);
    return role?.name || '';
  }


  private loadRoles(): void {
    this.roleService.getRoles().subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.roles = response.data;

        } else {
          console.warn('No se encontró data válida:', response);
          this.roles = [];
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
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
        } else {
          console.warn('No se encontró data válida:', response);
          this.areas = [];
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
        this.areas = [];
      }
    })
  }


}
