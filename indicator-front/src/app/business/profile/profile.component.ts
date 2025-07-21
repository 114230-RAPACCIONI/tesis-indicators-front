import {Component, inject, OnInit} from '@angular/core';
import {AreaDto} from '../../core/models/area.model';
import {RoleService} from '../../core/services/role.service';
import {AreaService} from '../../core/services/area.service';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {RoleDto} from '../../core/models/role.model';
import {DatePipe} from '@angular/common';
import {UserDto, UserDtoHelper} from '../../core/models/user.model';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';
import { UserService } from '../../core/services/user.service';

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

  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly userService = inject(UserService);

  userProfile?: UserDto;
  userDtoHelper = UserDtoHelper;
  roles: RoleDto[] = [];
  areas: AreaDto[] = [];

  editMode = false;
  initialProfile: any = {};

  form: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required]),
    username: new FormControl('', [Validators.required]),
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    phoneNumber: new FormControl('', []),
    dni: new FormControl('', [Validators.minLength(8), Validators.pattern(/^\d{7,8}$/)]),
    isActive: new FormControl(true),
    gender: new FormControl(null),
    birthDate: new FormControl(''),
    documentType: new FormControl(null),
    cuil: new FormControl('', [Validators.pattern(/^\d{2}-\d{8}-\d{1}$/)]),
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

    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar los roles');
      }
    });

    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar las áreas');
      }
    });

    this.loadProfile();
  }

  loadProfile() {
    this.loadingService.show('Cargando perfil...');
    this.userService.getOwnProfile().subscribe({
      next: (response: any) => {
        this.userProfile = response.data;
        this.initialProfile = { ...response.data };
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.loadingService.hide();
        this.toastService.error('Error al cargar el perfil');
      }
    });
  }

  enableEdit() {
    this.editMode = true;
  }

  cancelEdit() {
    this.editMode = false;
    this.userProfile = { ...this.initialProfile };
  }

  saveProfile() {
    if (!this.userProfile) return;
    this.loadingService.show('Actualizando perfil...');
    // Solo enviar los campos modificados
    const updatedFields: any = {};
    Object.keys(this.userProfile || {}).forEach(key => {
      if (this.userProfile && this.initialProfile && (this.userProfile as any)[key] !== (this.initialProfile as any)[key]) {
        updatedFields[key] = (this.userProfile as any)[key];
      }
    });
    if (Object.keys(updatedFields).length === 0) {
      this.loadingService.hide();
      this.toastService.info('No hay cambios para guardar');
      this.editMode = false;
      return;
    }
    this.userService.updateUser(this.userProfile.id, updatedFields).subscribe({
      next: (response: any) => {
        this.loadingService.hide();
        this.toastService.success('Perfil actualizado correctamente');
        this.editMode = false;
        this.initialProfile = { ...this.userProfile };
      },
      error: (error: any) => {
        this.loadingService.hide();
        this.toastService.error(error.error?.message || 'Error al actualizar el perfil');
      }
    });
  }

  private patchFormWithUser(user: UserDto): void {
    const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';

    const userAreas = user.userAreas ?? [];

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
      userAreas: userAreas
    });

    this.form.disable();
  }


  getRoleName(roleId: number): string {
    const role = this.roles?.find(r => r.id === roleId);
    return role?.name || '';
  }

}
