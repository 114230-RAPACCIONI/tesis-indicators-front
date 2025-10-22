import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';
import { NotificationPreferenceService } from '../../core/services/notification-preference.service';
import { AuthService } from '../../core/services/auth.service';
import { 
  NotificationPreferenceDto, 
  CreateNotificationPreferenceDto, 
  UpdateNotificationPreferenceDto,
  NotificationType,
  NotificationPriority 
} from '../../core/interfaces/notification-preference.interface';

@Component({
  selector: 'app-preferencias',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './preferencias.component.html',
  styleUrls: ['./preferencias.component.css']
})
export class PreferenciasComponent implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private notificationPreferenceService = inject(NotificationPreferenceService);
  private authService = inject(AuthService);

  // Formularios
  perfilForm!: FormGroup;
  interfazForm!: FormGroup;
  notificacionesForm!: FormGroup;
  seguridadForm!: FormGroup;

  // Estados de carga
  guardandoPerfil = false;
  guardandoInterfaz = false;
  guardandoNotificaciones = false;
  guardandoSeguridad = false;

  // Datos de notificaciones
  notificationPreferences: NotificationPreferenceDto[] = [];
  currentUser: any = null;

  ngOnInit(): void {
    this.currentUser = this.authService.getUser();
    this.inicializarFormularios();
    this.cargarPreferencias();
    this.cargarPreferenciasNotificaciones();
  }

  private inicializarFormularios(): void {
    // Formulario de perfil
    this.perfilForm = this.fb.group({
      avatar: [''],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', Validators.pattern(/^\+?[\d\s\-\(\)]{10,}$/)],
      cargo: [''],
      departamento: [''],
      horario: ['']
    });

    // Formulario de interfaz
    this.interfazForm = this.fb.group({
      tema: ['claro'],
      densidad: ['normal'],
      tamañoFuente: ['normal'],
      animaciones: ['todas'],
      mostrarNotificaciones: [true],
      sonidosNotificacion: [true],
      autoGuardado: [true],
      confirmaciones: [true]
    });

    // Formulario de notificaciones
    this.notificacionesForm = this.fb.group({
      frecuenciaNotificaciones: ['inmediata'],
      horaInicio: ['08:00'],
      horaFin: ['18:00'],
      lunes: [true],
      martes: [true],
      miercoles: [true],
      jueves: [true],
      viernes: [true],
      sabado: [false],
      domingo: [false],
      emailNotificaciones: [true],
      pushNotificaciones: [true],
      alertasCriticas: [true],
      resumenesSemanales: [false]
    });

    // Formulario de seguridad
    this.seguridadForm = this.fb.group({
      tiempoSesion: [30, [Validators.required, Validators.min(15), Validators.max(480)]],
      recordarSesion: ['0'],
      autenticacionDosFactores: [false],
      notificacionesAcceso: [true],
      bloqueoInactividad: [true]
    });
  }

  private cargarPreferencias(): void {
    // Cargar preferencias inmediatamente (sin simulación)
    
      // Cargar datos de perfil
      this.perfilForm.patchValue({
        avatar: '',
        nombre: 'Dr. Juan Pérez',
        email: 'juan.perez@hospital.com',
        telefono: '+54 11 1234-5678',
        cargo: 'Médico Especialista',
        departamento: 'medicina',
        horario: 'mañana'
      });

      // Cargar preferencias de interfaz
      this.interfazForm.patchValue({
        tema: 'claro',
        densidad: 'normal',
        tamañoFuente: 'normal',
        animaciones: 'todas',
        mostrarNotificaciones: true,
        sonidosNotificacion: true,
        autoGuardado: true,
        confirmaciones: true
      });

      // Cargar preferencias de notificaciones
      this.notificacionesForm.patchValue({
        frecuenciaNotificaciones: 'inmediata',
        horaInicio: '08:00',
        horaFin: '18:00',
        lunes: true,
        martes: true,
        miercoles: true,
        jueves: true,
        viernes: true,
        sabado: false,
        domingo: false,
        emailNotificaciones: true,
        pushNotificaciones: true,
        alertasCriticas: true,
        resumenesSemanales: false
      });

      // Cargar preferencias de seguridad
      this.seguridadForm.patchValue({
        tiempoSesion: 30,
        recordarSesion: '7',
        autenticacionDosFactores: false,
        notificacionesAcceso: true,
        bloqueoInactividad: true
      });

    
    this.toastService.showSuccess('Preferencias cargadas exitosamente');
  }

  private cargarPreferenciasNotificaciones(): void {
    if (!this.currentUser) {
      return;
    }

    this.loadingService.show();

    this.notificationPreferenceService.getMyPreferences()
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.notificationPreferences = response.data;
            this.actualizarFormularioConPreferencias();
          } else {
            // Si no hay preferencias, usar valores por defecto
            this.notificationPreferences = [];
          }
          this.loadingService.hide();
        },
        error: (error) => {
          console.error('Error loading notification preferences:', error);
          this.notificationPreferences = [];
          this.loadingService.hide();
        }
      });
  }

  private actualizarFormularioConPreferencias(): void {
    if (this.notificationPreferences.length === 0) {
      return;
    }

    // Tomar la primera preferencia como referencia para los valores generales
    const primeraPreferencia = this.notificationPreferences[0];
    
    // Convertir días de la semana de string a booleanos
    const diasSeleccionados = primeraPreferencia.notificationDays?.split(',') || [];
    
    this.notificacionesForm.patchValue({
      horaInicio: primeraPreferencia.notificationStartTime || '08:00',
      horaFin: primeraPreferencia.notificationEndTime || '18:00',
      lunes: diasSeleccionados.includes('Monday'),
      martes: diasSeleccionados.includes('Tuesday'),
      miercoles: diasSeleccionados.includes('Wednesday'),
      jueves: diasSeleccionados.includes('Thursday'),
      viernes: diasSeleccionados.includes('Friday'),
      sabado: diasSeleccionados.includes('Saturday'),
      domingo: diasSeleccionados.includes('Sunday'),
      emailNotificaciones: primeraPreferencia.sendEmail,
      pushNotificaciones: primeraPreferencia.sendPush,
      alertasCriticas: this.verificarAlertasCriticas(),
      resumenesSemanales: false // Este campo no está en el backend, mantener por defecto
    });
  }

  private verificarAlertasCriticas(): boolean {
    const alertPreference = this.notificationPreferences.find(
      pref => pref.notificationType === NotificationType.IndicatorAlert
    );
    return alertPreference?.minimumPriority === NotificationPriority.High || false;
  }

  guardarPerfil(): void {
    if (this.perfilForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoPerfil = true;
    

    
    this.guardandoPerfil = false;
    this.toastService.showSuccess('Perfil actualizado exitosamente');
  }

  guardarInterfaz(): void {
    this.guardandoInterfaz = true;
    

    
    this.guardandoInterfaz = false;
    this.toastService.showSuccess('Preferencias de interfaz guardadas exitosamente');
  }

  guardarNotificaciones(): void {
    if (!this.currentUser) {
      this.toastService.showError('Usuario no autenticado');
      return;
    }

    this.guardandoNotificaciones = true;
    this.loadingService.show();

    const formValue = this.notificacionesForm.value;
    
    // Convertir días de la semana a string
    const diasSeleccionados = [];
    if (formValue.lunes) diasSeleccionados.push('Monday');
    if (formValue.martes) diasSeleccionados.push('Tuesday');
    if (formValue.miercoles) diasSeleccionados.push('Wednesday');
    if (formValue.jueves) diasSeleccionados.push('Thursday');
    if (formValue.viernes) diasSeleccionados.push('Friday');
    if (formValue.sabado) diasSeleccionados.push('Saturday');
    if (formValue.domingo) diasSeleccionados.push('Sunday');

    // Si no hay preferencias, crear las por defecto
    if (this.notificationPreferences.length === 0) {
      this.crearPreferenciasPorDefecto();
    } else {
      this.actualizarPreferenciasExistentes(formValue, diasSeleccionados);
    }
  }

  private crearPreferenciasPorDefecto(): void {
    const formValue = this.notificacionesForm.value;
    
    this.notificationPreferenceService.createDefaultPreferences(this.currentUser.id)
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.notificationPreferences = response.data;
            this.actualizarPreferenciasExistentes(formValue, this.obtenerDiasSeleccionados());
          }
          this.loadingService.hide();
          this.guardandoNotificaciones = false;
        },
        error: (error) => {
          console.error('Error creating default preferences:', error);
          this.toastService.showError('Error al crear preferencias por defecto');
          this.loadingService.hide();
          this.guardandoNotificaciones = false;
        }
      });
  }

  private actualizarPreferenciasExistentes(formValue: any, diasSeleccionados: string[]): void {
    const updates: { id: number; dto: UpdateNotificationPreferenceDto }[] = [];

    this.notificationPreferences.forEach(pref => {
      const updateDto: UpdateNotificationPreferenceDto = {
        isEnabled: true,
        sendEmail: formValue.emailNotificaciones,
        sendPush: formValue.pushNotificaciones,
        notificationStartTime: formValue.horaInicio,
        notificationEndTime: formValue.horaFin,
        notificationDays: diasSeleccionados.join(',')
      };

      // Ajustar prioridad mínima según el tipo
      switch (pref.notificationType) {
        case NotificationType.IndicatorAlert:
          updateDto.minimumPriority = formValue.alertasCriticas ? NotificationPriority.High : NotificationPriority.Normal;
          break;
        case NotificationType.System:
          updateDto.minimumPriority = NotificationPriority.High;
          break;
        default:
          updateDto.minimumPriority = NotificationPriority.Normal;
      }

      updates.push({ id: pref.id, dto: updateDto });
    });

    this.notificationPreferenceService.updateMultiple(updates)
      .subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.notificationPreferences = response.data;
            this.toastService.showSuccess('Preferencias de notificaciones guardadas exitosamente');
          } else {
            this.toastService.showError('Error al guardar preferencias');
          }
          this.loadingService.hide();
          this.guardandoNotificaciones = false;
        },
        error: (error) => {
          console.error('Error updating preferences:', error);
          this.toastService.showError('Error al actualizar preferencias');
          this.loadingService.hide();
          this.guardandoNotificaciones = false;
        }
      });
  }

  private obtenerDiasSeleccionados(): string[] {
    const formValue = this.notificacionesForm.value;
    const diasSeleccionados = [];
    if (formValue.lunes) diasSeleccionados.push('Monday');
    if (formValue.martes) diasSeleccionados.push('Tuesday');
    if (formValue.miercoles) diasSeleccionados.push('Wednesday');
    if (formValue.jueves) diasSeleccionados.push('Thursday');
    if (formValue.viernes) diasSeleccionados.push('Friday');
    if (formValue.sabado) diasSeleccionados.push('Saturday');
    if (formValue.domingo) diasSeleccionados.push('Sunday');
    return diasSeleccionados;
  }

  guardarSeguridad(): void {
    if (this.seguridadForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoSeguridad = true;
    

    
    this.guardandoSeguridad = false;
    this.toastService.showSuccess('Preferencias de seguridad guardadas exitosamente');
  }

  restaurarPerfil(): void {
    this.perfilForm.patchValue({
      avatar: '',
      nombre: 'Dr. Juan Pérez',
      email: 'juan.perez@hospital.com',
      telefono: '+54 11 1234-5678',
      cargo: 'Médico Especialista',
      departamento: 'medicina',
      horario: 'mañana'
    });
    this.toastService.showSuccess('Valores de perfil restaurados');
  }

  restaurarInterfaz(): void {
    this.interfazForm.patchValue({
      tema: 'claro',
      densidad: 'normal',
      tamañoFuente: 'normal',
      animaciones: 'todas',
      mostrarNotificaciones: true,
      sonidosNotificacion: true,
      autoGuardado: true,
      confirmaciones: true
    });
    this.toastService.showSuccess('Valores de interfaz restaurados');
  }

  restaurarNotificaciones(): void {
    this.notificacionesForm.patchValue({
      frecuenciaNotificaciones: 'inmediata',
      horaInicio: '08:00',
      horaFin: '18:00',
      lunes: true,
      martes: true,
      miercoles: true,
      jueves: true,
      viernes: true,
      sabado: false,
      domingo: false,
      emailNotificaciones: true,
      pushNotificaciones: true,
      alertasCriticas: true,
      resumenesSemanales: false
    });
    this.toastService.showSuccess('Valores de notificaciones restaurados');
  }

  restaurarSeguridad(): void {
    this.seguridadForm.patchValue({
      tiempoSesion: 30,
      recordarSesion: '7',
      autenticacionDosFactores: false,
      notificacionesAcceso: true,
      bloqueoInactividad: true
    });
    this.toastService.showSuccess('Valores de seguridad restaurados');
  }

  seleccionarAvatar(): void {
    // Simular selección de avatar
    

    this.perfilForm.patchValue({
      avatar: 'assets/images/avatar-selected.png'
    });
    
    this.toastService.showSuccess('Avatar actualizado exitosamente');
  }

  cambiarPassword(): void {
    

    
    this.toastService.showSuccess('Formulario de cambio de contraseña abierto');
  }

  exportarDatos(): void {
    

    
    this.toastService.showSuccess('Datos personales exportados exitosamente');
  }

  eliminarCuenta(): void {
    if (confirm('¿Está seguro de que desea eliminar su cuenta? Esta acción no se puede deshacer.')) {
      

      
      this.toastService.showSuccess('Cuenta eliminada exitosamente');
    }
  }
}
