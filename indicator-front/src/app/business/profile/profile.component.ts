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
import { environment } from '../../../environmets/environment';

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

  initialProfile: any = {};
  
  // Variables para manejo de foto de perfil
  selectedFile?: File;
  imagePreview?: string;
  isUploadingPhoto = false;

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
        console.log('Perfil cargado:', response.data);
        this.userProfile = response.data;
        this.initialProfile = { ...response.data };
        
        // Actualizar el formulario con los datos del perfil
        if (this.userProfile) {
          this.patchFormWithUser(this.userProfile);
        }
      },
      error: (error: any) => {
        console.error('Error al cargar perfil:', error);
        this.toastService.error('Error al cargar el perfil');
      }
    });
  }

  private patchFormWithUser(user: UserDto): void {
    console.log('Actualizando formulario con datos del usuario:', user);
    
    const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';
    const hireDateFormatted = user.hireDate ? new Date(user.hireDate).toISOString().split('T')[0] : '';
    const terminationDateFormatted = user.terminationDate ? new Date(user.terminationDate).toISOString().split('T')[0] : '';

    const userAreas = user.userAreas ?? [];
    
    console.log('Datos formateados:', {
      birthDateFormatted,
      hireDateFormatted,
      terminationDateFormatted,
      userAreas,
      shift: user.shift,
      entryTime: user.entryTime,
      exitTime: user.exitTime
    });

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
      hireDate: hireDateFormatted,
      terminationDate: terminationDateFormatted,
      professionalLicense: user.professionalLicense ?? '',
      shift: user.shift ?? null,
      entryTime: user.entryTime ? user.entryTime.substring(0, 5) : '',
      exitTime: user.exitTime ? user.exitTime.substring(0, 5) : '',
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
        
        
        // Actualizar la ruta de la foto en el formulario
        this.form.patchValue({
          profilePicturePath: response.path
        });

        // Actualizar el usuario en localStorage
        if (this.userProfile) {
          this.userProfile.profilePicturePath = response.path;
          localStorage.setItem('user', JSON.stringify(this.userProfile));
        }

        this.toastService.success('Foto de perfil actualizada exitosamente');
        this.clearFileSelection();
      },
      error: (error) => {
        this.isUploadingPhoto = false;
        
        console.error('Error al subir foto:', error);
        this.toastService.error('Error al subir la foto de perfil');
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

  /**
   * Obtiene la URL completa de la imagen de perfil
   */
  getProfileImageUrl(imagePath?: string): string {
    if (!imagePath) return '';
    
    // Si ya es una URL completa, devolverla tal como está
    if (imagePath.startsWith('http')) {
      return imagePath;
    }
    
    // Si es una ruta relativa, construir la URL completa
    // Ajustar según tu configuración de servidor
    return `${environment.indicatorApiUrl}/uploads/${imagePath}`;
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
}
