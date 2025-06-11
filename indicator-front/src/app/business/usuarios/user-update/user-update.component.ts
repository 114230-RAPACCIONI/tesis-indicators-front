import {Component, inject, OnInit, ViewChild, ElementRef} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {UserService} from '../../../core/services/user.service';
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {Location, NgClass} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {DocumentsType, Gender, Shift} from '../../../core/models/enum.model';
import {UserDtoHelper} from '../../../core/models/user.model';

@Component({
  selector: 'app-user-update',
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './user-update.component.html',
  styleUrl: './user-update.component.css'
})
export class UserUpdateComponent implements OnInit {
  @ViewChild('fileInput') fileInput!: ElementRef;

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly router = inject(Router)
  private readonly route = inject(ActivatedRoute)
  private location = inject(Location);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  availableAreas: AreaDto[] = [];
  selectedAreas: number[] = [];
  isLoading = false;
  isSubmitting = false;
  errorMessage = '';
  successMessage = '';
  userId: number = 0;
  initialFormValue: any = {};

  form: FormGroup = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(3)]),
    name: new FormControl('', Validators.required), // Cambiado de 'name' a 'firstName'
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    phoneNumber: new FormControl(''),
    dni: new FormControl('', [Validators.pattern(/^\d{7,8}$/)]),
    isActive: new FormControl(true),
    gender: new FormControl(''),
    birthDate: new FormControl(''),
    documentType: new FormControl(''),
    cuil: new FormControl('', [Validators.pattern(/^\d{2}-\d{8}-\d{1}$/)]),
    hireDate: new FormControl('', Validators.required),
    terminationDate: new FormControl(''),
    professionalLicense: new FormControl(''),
    shift: new FormControl(''),
    entryTime: new FormControl(''),
    exitTime: new FormControl(''),
    address: new FormControl(''),
    roleId: new FormControl('', Validators.required),
    areaIds: new FormControl([], Validators.required),
    profilePicturePath: new FormControl(''), // Para la imagen de perfil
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

        const formData = {
          username: user.username,
          name: user.name,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber ?? '',
          dni: user.dni ?? '',
          isActive: user.isActive,
          gender: user.gender ?? '',
          birthDate: birthDateFormatted,
          documentType: user.documentType ?? '',
          cuil: user.cuil ?? '',
          hireDate: user.hireDate ?? '',
          terminationDate: user.terminationDate ?? '',
          professionalLicense: user.professionalLicense ?? '',
          shift: user.shift ?? '',
          entryTime: user.entryTime?.substring(0, 5) ?? '',
          exitTime: user.exitTime?.substring(0, 5) ?? '',
          address: user.address ?? '',
          roleId: user.role?.id ?? '',
          areaIds: userAreaIds,
          profilePicturePath: user.profilePicturePath ?? ''
        };

        this.form.patchValue(formData);
        this.selectedAreas = [...userAreaIds];
        this.initialFormValue = { ...formData }; // Guardar valores iniciales
      },
      error: (err) => {
        console.error('Error al cargar el usuario', err);
        this.errorMessage = 'Error al cargar los datos del usuario';
      }
    });
  }

  loadAreas(): void {
    this.areaService.getAreas().subscribe({
      next: (response: any) => {
        if (response && response.data && Array.isArray(response.data)) {
          this.areas = response.data;
          this.availableAreas = response.data; // Para el template
          this.errorMessage = '';
        } else {
          this.areas = [];
          this.availableAreas = [];
          this.errorMessage = 'Formato de datos inválido';
        }
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
        this.errorMessage = 'Error al cargar las áreas disponibles';
        this.areas = [];
        this.availableAreas = [];
      }
    });
  }

  // ============= MÉTODOS PARA GESTIÓN DE ARCHIVOS =============

  triggerFileUpload(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        this.errorMessage = 'Por favor selecciona un archivo de imagen válido';
        return;
      }

      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'La imagen no puede ser mayor a 5MB';
        return;
      }

      // Crear URL temporal para preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.form.patchValue({
          profilePicturePath: e.target.result
        });
      };
      reader.readAsDataURL(file);

      // Aquí puedes agregar lógica para subir el archivo al servidor
      this.uploadProfilePicture(file);
    }
  }

  private uploadProfilePicture(file: File): void {
    // Implementar upload al servidor
    // this.userService.uploadProfilePicture(this.userId, file).subscribe({
    //   next: (response) => {
    //     this.form.patchValue({
    //       profilePicturePath: response.data.profilePicturePath
    //     });
    //     this.successMessage = 'Imagen actualizada correctamente';
    //   },
    //   error: (error) => {
    //     this.errorMessage = 'Error al subir la imagen';
    //   }
    // });
  }

  // ============= MÉTODOS PARA GESTIÓN DE ÁREAS =============

  onAreaChange(event: any, areaId: number): void {
    const isChecked = event.target.checked;

    if (isChecked) {
      if (!this.selectedAreas.includes(areaId)) {
        this.selectedAreas.push(areaId);
      }
    } else {
      this.selectedAreas = this.selectedAreas.filter(id => id !== areaId);
    }

    // Actualizar el FormControl
    this.form.patchValue({
      areaIds: [...this.selectedAreas]
    });
  }

  removeArea(areaId: number): void {
    this.selectedAreas = this.selectedAreas.filter(id => id !== areaId);
    this.form.patchValue({
      areaIds: [...this.selectedAreas]
    });

    // Desmarcar el checkbox correspondiente
    const checkbox = document.getElementById(`area-${areaId}`) as HTMLInputElement;
    if (checkbox) {
      checkbox.checked = false;
    }
  }

  getAreaName(areaId: number): string {
    const area = this.availableAreas.find(a => a.id === areaId);
    return area ? area.name : 'Área desconocida';
  }


  // ============= ACCIONES DEL FORMULARIO =============

  onCancel(): void {
    if (this.form.dirty) {
      const confirmed = confirm('¿Estás seguro de que quieres cancelar? Se perderán todos los cambios no guardados.');
      if (confirmed) {
        this.goBack();
      }
    } else {
      this.goBack();
    }
  }

  onReset(): void {
    const confirmed = confirm('¿Estás seguro de que quieres restablecer el formulario? Se perderán todos los cambios.');
    if (confirmed) {
      this.form.patchValue(this.initialFormValue);
      this.selectedAreas = [...this.initialFormValue.areaIds];
      this.form.markAsPristine();
      this.form.markAsUntouched();
      this.successMessage = 'Formulario restablecido';

      // Actualizar checkboxes
      this.updateAreaCheckboxes();
    }
  }

  private updateAreaCheckboxes(): void {
    this.availableAreas.forEach(area => {
      const checkbox = document.getElementById(`area-${area.id}`) as HTMLInputElement;
      if (checkbox) {
        checkbox.checked = this.selectedAreas.includes(area.id);
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';

      const updateData = {
        username: this.form.value.username,
        name: this.form.value.firstName, // Mapear de vuelta a 'name'
        lastName: this.form.value.lastName,
        email: this.form.value.email,
        phoneNumber: this.form.value.phoneNumber || null,
        dni: this.form.value.dni || null,
        gender: this.form.value.gender || null,
        birthDate: this.form.value.birthDate || null,
        documentType: this.form.value.documentType || null,
        cuil: this.form.value.cuil || null,
        hireDate: this.form.value.hireDate || null,
        terminationDate: this.form.value.terminationDate || null,
        professionalLicense: this.form.value.professionalLicense || null,
        shift: this.form.value.shift || null,
        entryTime: this.form.value.entryTime || null,
        exitTime: this.form.value.exitTime || null,
        address: this.form.value.address || null,
        roleId: Number(this.form.value.roleId),
        areaIds: this.selectedAreas.map(id => Number(id)),
        isActive: this.form.value.isActive,
        profilePicturePath: this.form.value.profilePicturePath || null
      };

      console.log('Datos a enviar:', updateData);

      // Descomenta cuando tengas el servicio listo
      // this.userService.updateUser(this.userId, updateData).subscribe({
      //   next: (response) => {
      //     this.isSubmitting = false;
      //     this.successMessage = 'Usuario actualizado exitosamente';
      //     this.form.markAsPristine();
      //
      //     setTimeout(() => {
      //       this.router.navigate(['/usuarios']);
      //     }, 2000);
      //   },
      //   error: (error) => {
      //     this.isSubmitting = false;
      //     this.errorMessage = error.error?.message || 'Error al actualizar el usuario';
      //     console.error('Error:', error);
      //   }
      // });

      // Simulación temporal
      setTimeout(() => {
        this.isSubmitting = false;
        this.successMessage = 'Usuario actualizado exitosamente (simulación)';
        this.form.markAsPristine();
      }, 2000);

    } else {
      this.markFormGroupTouched(this.form);
      this.errorMessage = 'Por favor completa todos los campos requeridos';
    }
  }

  // ============= MÉTODOS AUXILIARES =============

  goBack(): void {
    this.location.back();
  }

  private loadRoles(): void {
    this.roleService.getRoles().subscribe({
      next: (response: any) => {
        if (response && response.data && Array.isArray(response.data)) {
          this.roles = response.data;
          this.errorMessage = '';
        } else {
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
      { value: DocumentsType.DNI, label: 'Dni' },
      { value: DocumentsType.PASAPORTE, label: 'Pasaporte' },
      { value: DocumentsType.OTRO, label: 'Otro' }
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

  protected readonly userDtoHelper = UserDtoHelper;
}
