import {Component, inject, OnInit} from '@angular/core';
import {AreaDto} from '../../core/models/area.model';
import {RoleService} from '../../core/services/role.service';
import {AreaService} from '../../core/services/area.service';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {RoleDto} from '../../core/models/role.model';
import {DatePipe, NgClass} from '@angular/common';
import {DocumentType, Gender, Shift, UserDto, UserDtoHelper} from '../../core/models/user.model';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';
import { UserService } from '../../core/services/user.service';
import { environment } from '../../../environmets/environment';

@Component({
  selector: 'app-profile',
  imports: [
    DatePipe,
    FormsModule,
    ReactiveFormsModule,
    NgClass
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

  initialProfile: any = {};

  // Variables para manejo de foto de perfil
  selectedFile?: File;
  imagePreview?: string;
  isUploadingPhoto = false;
  isDeletingPhoto = false;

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
        // Usuario guardado incompleto, cargando desde API
      }
    } else {
      // No hay usuario logueado en localStorage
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
    this.userService.getOwnProfile().subscribe({
      next: (response: any) => {
        if (!environment.production) {
          console.log('[ProfileComponent] getOwnProfile response:', response);
        }
        if (response.success && response.data) {
          this.userProfile = response.data;
          this.initialProfile = { ...response.data };

          // Actualizar el formulario con los datos del perfil
          if (this.userProfile) {
            this.patchFormWithUser(this.userProfile);

            // Actualizar localStorage con los datos actualizados
            localStorage.setItem('user', JSON.stringify(this.userProfile));
          }
        }
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar el perfil');
      }
    });
  }

  private patchFormWithUser(user: UserDto): void {
    const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';
    const hireDateFormatted = user.hireDate ? new Date(user.hireDate).toISOString().split('T')[0] : '';
    const terminationDateFormatted = user.terminationDate ? new Date(user.terminationDate).toISOString().split('T')[0] : '';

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
      gender: this.mapGender(user.gender),
      birthDate: birthDateFormatted,
      documentType: this.mapDocumentType(user.documentType),
      cuil: user.cuil ?? '',
      hireDate: hireDateFormatted,
      terminationDate: terminationDateFormatted,
      professionalLicense: user.professionalLicense ?? '',
      shift: this.mapShift(user.shift),
      entryTime: user.entryTime ? user.entryTime.substring(0, 5) : '',
      exitTime: user.exitTime ? user.exitTime.substring(0, 5) : '',
      address: user.address ?? '',
      profilePicturePath: user.profilePicturePath ?? '',
      roleId: user.role?.id ?? null,
      userAreas: userAreas
    });

    if (!environment.production) {
      console.log('[ProfileComponent] User profile assigned:', user);
      console.log('[ProfileComponent] Form patched with values:', this.form.getRawValue());
    }

    this.form.disable();
  }
  getRoleName(roleId: number | string | null | undefined): string {
    if (roleId === null || roleId === undefined) {
      return this.userProfile?.role?.name || '';
    }

    const numericRoleId = Number(roleId);
    const role = this.roles?.find(r => r.id === numericRoleId);
    return role?.name || this.userProfile?.role?.name || '';
  }

  getFormValue(controlName: string): any {
    const control = this.form.get(controlName);
    if (!control) {
      return null;
    }

    const value = control.value;
    if (value === undefined || value === null || value === '') {
      return null;
    }

    return value;
  }

  getUsername(): string {
    return this.getFormValue('username') ?? this.userProfile?.username ?? '';
  }

  getEmail(): string {
    return this.getFormValue('email') ?? this.userProfile?.email ?? '';
  }

  hasPhoneNumber(): boolean {
    const phone = this.getPhoneNumber();
    return !!phone && phone.trim() !== '';
  }

  getPhoneNumber(): string {
    const value = this.getFormValue('phoneNumber');
    if (value !== null) {
      return value;
    }
    return this.userProfile?.phoneNumber ?? '';
  }

  getRoleDisplay(): string {
    const roleId = this.getFormValue('roleId');
    if (roleId !== null) {
      return this.getRoleName(roleId) || 'No asignado';
    }
    return this.userProfile?.role?.name || 'No asignado';
  }

  getHireDate(): string | null {
    const value = this.getFormValue('hireDate');
    return value !== null ? value : (this.userProfile?.hireDate ?? null);
  }

  getTerminationDate(): string | null {
    const value = this.getFormValue('terminationDate');
    return value !== null ? value : (this.userProfile?.terminationDate ?? null);
  }

  getBirthDate(): string | null {
    const value = this.getFormValue('birthDate');
    return value !== null ? value : (this.userProfile?.birthDate ?? null);
  }

  getGenderDisplay(): string {
    const formValue = this.getFormValue('gender');
    const targetGender = formValue !== null ? formValue : (this.userProfile?.gender as any);
    return UserDtoHelper.getGenderName(targetGender) || 'No especificado';
  }

  hasAddress(): boolean {
    const address = this.getAddress();
    return !!address && address.trim() !== '';
  }

  getAddress(): string {
    const value = this.getFormValue('address');
    if (value !== null) {
      return value;
    }
    return this.userProfile?.address ?? '';
  }

  getDocumentTypeDisplay(): string {
    const value = this.getFormValue('documentType');
    const target = value !== null ? value : (this.userProfile?.documentType as any);
    return UserDtoHelper.getDocumentTypeName(target) || 'No especificado';
  }

  getDni(): string | null {
    const value = this.getFormValue('dni');
    return value !== null ? value : (this.userProfile?.dni ?? null);
  }

  getCuil(): string | null {
    const value = this.getFormValue('cuil');
    return value !== null ? value : (this.userProfile?.cuil ?? null);
  }

  getProfessionalLicense(): string | null {
    const value = this.getFormValue('professionalLicense');
    return value !== null ? value : (this.userProfile?.professionalLicense ?? null);
  }

  isActive(): boolean {
    const formValue = this.getFormValue('isActive');
    if (formValue !== null) {
      return !!formValue;
    }
    return !!this.userProfile?.isActive;
  }

  getStatusBadgeClasses(): string {
    return this.isActive()
      ? 'bg-success bg-opacity-10 text-white border-success border-opacity-25'
      : 'bg-danger bg-opacity-10 text-white border-danger border-opacity-25';
  }

  getShiftDisplay(): string {
    const rawValue = this.getFormValue('shift');
    if (rawValue !== null) {
      return UserDtoHelper.getShiftName(rawValue) || 'No especificado';
    }
    if (this.userProfile?.shift) {
      return UserDtoHelper.getShiftName(this.userProfile.shift as any) || 'No especificado';
    }
    return 'No especificado';
  }

  hasEntryTime(): boolean {
    return !!this.getEntryTimeDisplay();
  }

  getEntryTimeDisplay(): string | null {
    const entryFromForm = this.getFormValue('entryTime');
    if (entryFromForm) {
      return entryFromForm;
    }
    if (this.userProfile) {
      return UserDtoHelper.formatEntryTime(this.userProfile);
    }
    return null;
  }

  hasExitTime(): boolean {
    return !!this.getExitTimeDisplay();
  }

  getExitTimeDisplay(): string | null {
    const exitFromForm = this.getFormValue('exitTime');
    if (exitFromForm) {
      return exitFromForm;
    }
    if (this.userProfile) {
      return UserDtoHelper.formatExitTime(this.userProfile);
    }
    return null;
  }

  hasAreasAssigned(): boolean {
    return !!(this.userProfile && UserDtoHelper.getAreaNames(this.userProfile).length > 0);
  }

  getAreaNames(): string[] {
    if (!this.userProfile) {
      return [];
    }
    return UserDtoHelper.getAreaNames(this.userProfile);
  }

  getTotalAreas(): number {
    return this.getAreaNames().length;
  }

  // =================== MÉTODOS PARA FOTOS DE PERFIL ===================

  /**
   * Maneja la selección de archivo de imagen
   */
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];

      // Validar tipo de archivo
      if (!this.isValidImageFile(file)) {
        this.toastService.error('Solo se permiten archivos de imagen (JPG, PNG, GIF)');
        return;
      }

      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.toastService.error('El archivo no debe superar los 5MB');
        return;
      }

      this.selectedFile = file;
      this.generateImagePreview(file);
    }
  }

  /**
   * Genera una vista previa de la imagen seleccionada
   */
  private generateImagePreview(file: File): void {
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imagePreview = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  /**
   * Valida si el archivo es una imagen válida
   */
  private isValidImageFile(file: File): boolean {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    return allowedTypes.includes(file.type);
  }

  /**
   * Sube la foto de perfil seleccionada
   */
  uploadProfilePicture(): void {
    if (!this.selectedFile || !this.userProfile) {
      this.toastService.error('Selecciona una imagen primero');
      return;
    }

    this.isUploadingPhoto = true;


    this.userService.uploadProfilePicture(this.userProfile.id, this.selectedFile).subscribe({
      next: (response) => {
        this.isUploadingPhoto = false;

        if (response.success && response.data) {
          // Actualizar la ruta de la foto en el formulario inmediatamente
          const imagePath = response.data;
          this.form.patchValue({
            profilePicturePath: imagePath
          });

          // Limpiar la vista previa para mostrar la imagen guardada
          this.imagePreview = undefined;

          // Actualizar el usuario en localStorage
          if (this.userProfile) {
            this.userProfile.profilePicturePath = imagePath;
            localStorage.setItem('user', JSON.stringify(this.userProfile));
          }

          this.toastService.success(response.message || 'Foto de perfil actualizada exitosamente');
          this.clearFileSelection();

          // Disparar evento para actualizar el header
          window.dispatchEvent(new Event('profileUpdated'));

          // Esperar un momento antes de recargar para asegurar que la BD se actualizó
          setTimeout(() => {
            this.loadProfile();
          }, 500);
        } else {
          this.toastService.error(response.message || 'Error al subir la foto de perfil');
        }
      },
      error: (error) => {
        this.isUploadingPhoto = false;
        const errorMessage = error?.error?.message || error?.message || error?.error?.Message || 'Error al subir la foto de perfil';
        this.toastService.error(errorMessage);
      }
    });
  }

  /**
   * Cancela la selección de archivo
   */
  cancelFileSelection(): void {
    this.clearFileSelection();
  }

  /**
   * Limpia la selección de archivo y preview
   */
  private clearFileSelection(): void {
    this.selectedFile = undefined;
    this.imagePreview = undefined;

    // Limpiar el input de archivo
    const fileInput = document.getElementById('profilePictureInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  getCurrentProfileImagePath(): string {
    const formValue = this.form.get('profilePicturePath')?.value;

    if (formValue && typeof formValue === 'string' && formValue.trim() !== '') {
      return formValue.trim();
    }

    if (this.userProfile?.profilePicturePath) {
      return this.userProfile.profilePicturePath;
    }

    return '';
  }

  getProfileImageUrl(imagePath?: string): string {
    const targetPath = imagePath ?? this.getCurrentProfileImagePath();

    if (!targetPath) {
      return '';
    }

    if (targetPath.startsWith('http')) {
      return targetPath;
    }

    const baseUrl = environment.apiUrl || environment.indicatorApiUrl.replace('/api', '');
    const cleanPath = targetPath.startsWith('/') ? targetPath.substring(1) : targetPath;

    return `${baseUrl}/${cleanPath}`;
  }

  /**
   * Trigger para abrir el selector de archivos
   */
  triggerFileInput(): void {
    const fileInput = document.getElementById('profilePictureInput') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  /**
   * Elimina la foto de perfil del usuario
   */
  deleteProfilePicture(): void {
    if (!this.userProfile || !this.getCurrentProfileImagePath()) {
      this.toastService.error('No hay foto de perfil para eliminar');
      return;
    }

    if (!confirm('¿Estás seguro de que deseas eliminar tu foto de perfil?')) {
      return;
    }

    this.isDeletingPhoto = true;

    this.userService.deleteProfilePicture(this.userProfile.id).subscribe({
      next: (response) => {
        this.isDeletingPhoto = false;

        if (response.success) {
          // Limpiar la ruta de la foto en el formulario
          this.form.patchValue({
            profilePicturePath: ''
          });

          // Actualizar el usuario en localStorage
          if (this.userProfile) {
            this.userProfile.profilePicturePath = '';
            localStorage.setItem('user', JSON.stringify(this.userProfile));
          }

          this.toastService.success(response.message || 'Foto de perfil eliminada exitosamente');

          // Disparar evento para actualizar el header
          window.dispatchEvent(new Event('profileUpdated'));

          // Recargar el perfil para asegurar que se actualizó
          setTimeout(() => {
            this.loadProfile();
          }, 500);
        } else {
          this.toastService.error(response.message || 'Error al eliminar la foto de perfil');
        }
      },
      error: (error) => {
        this.isDeletingPhoto = false;
        const errorMessage = error?.error?.message || error?.message || error?.error?.Message || 'Error al eliminar la foto de perfil';
        this.toastService.error(errorMessage);
      }
    });
  }

  private mapGender(value: Gender | number | string | null | undefined): Gender | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      const mapping: Record<string, Gender> = {
        masculino: 'Masculino',
        hombre: 'Masculino',
        male: 'Masculino',
        femenino: 'Femenino',
        mujer: 'Femenino',
        female: 'Femenino',
        otro: 'Otro',
        other: 'Otro'
      };
      return mapping[normalized] ?? null;
    }

    const mapping: Record<number, Gender> = {
      0: 'Masculino',
      1: 'Femenino',
      2: 'Otro'
    };

    return mapping[value] ?? null;
  }

  private mapDocumentType(value: DocumentType | number | string | null | undefined): DocumentType | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      const mapping: Record<string, DocumentType> = {
        dni: 'DNI',
        documento: 'DNI',
        'documento nacional de identidad': 'DNI',
        passport: 'Pasaporte',
        pasaporte: 'Pasaporte',
        other: 'Otro',
        otro: 'Otro'
      };
      return mapping[normalized] ?? null;
    }

    const mapping: Record<number, DocumentType> = {
      0: 'DNI',
      1: 'Pasaporte',
      2: 'Otro'
    };

    return mapping[value] ?? null;
  }

  private mapShift(value: Shift | number | string | null | undefined): Shift | null {
    if (value === null || value === undefined) {
      return null;
    }

    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      const mapping: Record<string, Shift> = {
        mañana: 'Mañana',
        manana: 'Mañana',
        morning: 'Mañana',
        tarde: 'Tarde',
        afternoon: 'Tarde',
        noche: 'Noche',
        night: 'Noche',
        rotativo: 'Rotativo',
        rotating: 'Rotativo'
      };
      return mapping[normalized] ?? null;
    }

    const mapping: Record<number, Shift> = {
      0: 'Mañana',
      1: 'Tarde',
      2: 'Noche',
      3: 'Rotativo'
    };

    return mapping[value] ?? null;
  }
}
