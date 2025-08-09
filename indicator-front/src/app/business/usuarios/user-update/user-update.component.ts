import {Component, inject, OnInit, ViewChild, ElementRef} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {UserService} from '../../../core/services/user.service';
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {Location} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {DocumentsType, Gender, Shift} from '../../../core/models/enum.model';
import {UserDtoHelper} from '../../../core/models/user.model';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';

@Component({
  selector: 'app-user-update',
  imports: [
    ReactiveFormsModule,
    BadgeComponent,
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
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  availableAreas: AreaDto[] = [];
  selectedAreas: number[] = [];
  areaIdToName: Record<number, string> = {};
  isLoading = false;
  isSubmitting = false;
  userId: number = 0;
  initialFormValue: any = {};

  form: FormGroup = new FormGroup({
    username: new FormControl('', Validators.minLength(3)),
    name: new FormControl(''),
    lastName: new FormControl(''),
    email: new FormControl('', Validators.email),
    phoneNumber: new FormControl(''),
    dni: new FormControl(''),
    isActive: new FormControl(true),
    gender: new FormControl(''),
    birthDate: new FormControl(''),
    documentType: new FormControl(''),
    cuil: new FormControl(''),
    hireDate: new FormControl(''),
    terminationDate: new FormControl(''),
    professionalLicense: new FormControl(''),
    shift: new FormControl(''),
    entryTime: new FormControl(''),
    exitTime: new FormControl(''),
    address: new FormControl(''),
    roleId: new FormControl(''),
    areaIds: new FormControl([]),
    profilePicturePath: new FormControl(''),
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
    this.loadingService.show('Cargando usuario...');
    this.userService.getUserById(id).subscribe({
      next: (response) => {
        const user = response.data;
        const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';
        const hireDateFormatted = user.hireDate ? new Date(user.hireDate).toISOString().split('T')[0] : '';
        const terminationDateFormatted = user.terminationDate ? new Date(user.terminationDate).toISOString().split('T')[0] : '';
        const userAreaIds = user.userAreas ? user.userAreas.map((ua: any) => ua.area.id) : [];
        // Construir mapa id->nombre a partir de las áreas del usuario
        this.areaIdToName = {};
        if (user.userAreas && Array.isArray(user.userAreas)) {
          user.userAreas.forEach((ua: any) => {
            const id = ua?.area?.id;
            const name = ua?.area?.name;
            if (id != null && typeof name === 'string') {
              this.areaIdToName[Number(id)] = name;
            }
          });
        }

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
          hireDate: hireDateFormatted,
          terminationDate: terminationDateFormatted,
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
        this.initialFormValue = { ...formData };
        this.loadingService.hide();
      },
      error: (err) => {
        console.error('Error al cargar el usuario', err);
        this.toastService.error('Error al cargar los datos del usuario');
        this.loadingService.hide();
      }
    });
  }

  loadAreas(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
        this.availableAreas = response.data;
        // Completar el mapa con las áreas disponibles
        if (this.availableAreas && Array.isArray(this.availableAreas)) {
          this.availableAreas.forEach(a => {
            if (a && a.id != null && typeof a.name === 'string') {
              this.areaIdToName[Number(a.id)] = a.name;
            }
          });
        }
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar las áreas');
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
        this.toastService.error('Por favor selecciona un archivo de imagen válido');
        return;
      }

      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.toastService.error('La imagen no puede ser mayor a 5MB');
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
    const idToFind = typeof areaId === 'string' ? parseInt(areaId, 10) : areaId;
    const mappedName = this.areaIdToName[Number(idToFind)];
    if (mappedName) {
      return mappedName;
    }
    const source = this.availableAreas && this.availableAreas.length > 0 ? this.availableAreas : this.areas;
    const area = source.find(a => Number(a.id) === Number(idToFind));
    return area ? area.name : 'Área desconocida';
  }


  // ============= ACCIONES DEL FORMULARIO =============

  onCancel(): void {
    if (this.form.dirty) {
      const confirmed = confirm('¿Estás seguro de que quieres cancelar? Se perderán todos los cambios no guardados.');
      if (confirmed) {
        this.goBackOrDefault('/usuarios');
      }
    } else {
      this.goBackOrDefault('/usuarios');
    }
  }

  onReset(): void {
    const confirmed = confirm('¿Estás seguro de que quieres restablecer el formulario? Se perderán todos los cambios.');
    if (confirmed) {
      this.form.patchValue(this.initialFormValue);
      this.selectedAreas = [...this.initialFormValue.areaIds];
      this.form.markAsPristine();
      this.form.markAsUntouched();
      this.toastService.success('Formulario restablecido');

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
      this.loadingService.show('Actualizando usuario...');
      const updateData = {
        username: this.form.value.username,
        name: this.form.value.name,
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

      this.userService.updateUser(this.userId, updateData).subscribe({
        next: (response: any) => {
          this.loadingService.hide();
          this.toastService.success('Usuario actualizado exitosamente');
          this.form.markAsPristine();
          setTimeout(() => {
            this.router.navigate(['/usuarios']);
          }, 2000);
        },
        error: (error: any) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al actualizar el usuario');
          console.error('Error:', error);
        }
      });
    } else {
      this.markFormGroupTouched(this.form);
      this.toastService.error('Por favor completa todos los campos requeridos');
    }
  }

  // ============= MÉTODOS AUXILIARES =============

  goBackOrDefault(defaultRoute: string = '/usuarios') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  private loadRoles(): void {
    console.log('Cargando roles...');
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        console.log('Respuesta de roles:', response);
        if (response && response.data && Array.isArray(response.data)) {
          this.roles = response.data;
        } else {
          this.roles = [];
          this.toastService.error('Formato de datos inválido');
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
        this.toastService.error('Error al cargar los roles disponibles');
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
      { value: 'Male', label: 'Masculino' },
      { value: 'Female', label: 'Femenino' },
      { value: 'Other', label: 'Otro' }
    ];
  }
  getDocumentTypeOptions() {
    return [
      { value: 'Dni', label: 'DNI' },
      { value: 'Passport', label: 'Pasaporte' },
      { value: 'Other', label: 'Otro' }
    ];
  }
  getShiftsOptions() {
    return [
      { value: 'Morning', label: 'Mañana' },
      { value: 'Afternoon', label: 'Tarde' },
      { value: 'Night', label: 'Noche' },
      { value: 'Rotating', label: 'Rotativo' }
    ];
  }

  protected readonly userDtoHelper = UserDtoHelper;
}
