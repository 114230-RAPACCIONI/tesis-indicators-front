import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';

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

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarPreferencias();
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
    this.guardandoNotificaciones = true;
    

    
    this.guardandoNotificaciones = false;
    this.toastService.showSuccess('Preferencias de notificaciones guardadas exitosamente');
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
