import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-configuracion-general',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgIf],
  templateUrl: './configuracion-general.component.html',
  styleUrls: ['./configuracion-general.component.css']
})
export class ConfiguracionGeneralComponent implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  // Formularios
  appConfigForm!: FormGroup;
  notificacionesForm!: FormGroup;
  seguridadForm!: FormGroup;
  rendimientoForm!: FormGroup;

  // Estados de carga
  guardandoApp = false;
  guardandoNotificaciones = false;
  guardandoSeguridad = false;
  guardandoRendimiento = false;

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarConfiguracion();
  }

  private inicializarFormularios(): void {
    // Formulario de configuración de la aplicación
    this.appConfigForm = this.fb.group({
      nombreHospital: ['', [Validators.required, Validators.minLength(3)]],
      codigoHospital: ['', [Validators.required, Validators.pattern(/^[A-Z0-9]{3,10}$/)]],
      zonaHoraria: ['', Validators.required],
      idioma: ['', Validators.required],
      moneda: ['', Validators.required],
      formatoFecha: ['', Validators.required]
    });

    // Formulario de notificaciones
    this.notificacionesForm = this.fb.group({
      emailNotificaciones: ['', [Validators.required, Validators.email]],
      telefonoNotificaciones: ['', Validators.pattern(/^\+?[\d\s\-\(\)]{10,}$/)],
      frecuenciaReportes: [''],
      horaReportes: [''],
      emailHabilitado: [true],
      smsHabilitado: [false],
      pushHabilitado: [true],
      reportesAutomaticos: [true]
    });

    // Formulario de seguridad
    this.seguridadForm = this.fb.group({
      tiempoSesion: [30, [Validators.required, Validators.min(15), Validators.max(480)]],
      intentosMaximos: [5, [Validators.required, Validators.min(3), Validators.max(10)]],
      longitudMinima: [8, [Validators.required, Validators.min(6), Validators.max(20)]],
      diasExpiracion: [90, [Validators.required, Validators.min(30), Validators.max(365)]],
      autenticacionDosFactores: [false],
      registroActividad: [true],
      bloqueoIP: [false],
      cifradoDatos: [true]
    });

    // Formulario de rendimiento
    this.rendimientoForm = this.fb.group({
      tiempoCache: [30, [Validators.required, Validators.min(5), Validators.max(1440)]],
      maximoRegistros: [50, [Validators.required, Validators.min(10), Validators.max(1000)]],
      tiempoBackup: [24, [Validators.required, Validators.min(1), Validators.max(168)]],
      retencionLogs: [30, [Validators.required, Validators.min(7), Validators.max(365)]],
      compresionDatos: [true],
      optimizacionAutomatica: [true],
      limpiezaAutomatica: [false],
      monitoreoRendimiento: [true]
    });
  }

  private cargarConfiguracion(): void {
    // Simular carga de configuración desde el backend
    this.loadingService.show('Cargando configuración...');

    setTimeout(() => {
      // Configuración de la aplicación
      this.appConfigForm.patchValue({
        nombreHospital: 'Hospital General San Martín',
        codigoHospital: 'HOSP001',
        zonaHoraria: 'America/Argentina/Buenos_Aires',
        idioma: 'es',
        moneda: 'ARS',
        formatoFecha: 'dd/MM/yyyy'
      });

      // Configuración de notificaciones
      this.notificacionesForm.patchValue({
        emailNotificaciones: 'admin@hospital.com',
        telefonoNotificaciones: '+54 11 1234-5678',
        frecuenciaReportes: 'diario',
        horaReportes: '08:00',
        emailHabilitado: true,
        smsHabilitado: false,
        pushHabilitado: true,
        reportesAutomaticos: true
      });

      // Configuración de seguridad
      this.seguridadForm.patchValue({
        tiempoSesion: 30,
        intentosMaximos: 5,
        longitudMinima: 8,
        diasExpiracion: 90,
        autenticacionDosFactores: false,
        registroActividad: true,
        bloqueoIP: false,
        cifradoDatos: true
      });

      // Configuración de rendimiento
      this.rendimientoForm.patchValue({
        tiempoCache: 30,
        maximoRegistros: 50,
        tiempoBackup: 24,
        retencionLogs: 30,
        compresionDatos: true,
        optimizacionAutomatica: true,
        limpiezaAutomatica: false,
        monitoreoRendimiento: true
      });

      this.loadingService.hide();
      this.toastService.showSuccess('Configuración cargada exitosamente');
    }, 1500);
  }

  guardarConfiguracionApp(): void {
    if (this.appConfigForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoApp = true;
    this.loadingService.show('Guardando configuración de la aplicación...');

    setTimeout(() => {
      this.loadingService.hide();
      this.guardandoApp = false;
      this.toastService.showSuccess('Configuración de la aplicación guardada exitosamente');
    }, 2000);
  }

  guardarConfiguracionNotificaciones(): void {
    if (this.notificacionesForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoNotificaciones = true;
    this.loadingService.show('Guardando configuración de notificaciones...');

    setTimeout(() => {
      this.loadingService.hide();
      this.guardandoNotificaciones = false;
      this.toastService.showSuccess('Configuración de notificaciones guardada exitosamente');
    }, 2000);
  }

  guardarConfiguracionSeguridad(): void {
    if (this.seguridadForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoSeguridad = true;
    this.loadingService.show('Guardando configuración de seguridad...');

    setTimeout(() => {
      this.loadingService.hide();
      this.guardandoSeguridad = false;
      this.toastService.showSuccess('Configuración de seguridad guardada exitosamente');
    }, 2000);
  }

  guardarConfiguracionRendimiento(): void {
    if (this.rendimientoForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoRendimiento = true;
    this.loadingService.show('Guardando configuración de rendimiento...');

    setTimeout(() => {
      this.loadingService.hide();
      this.guardandoRendimiento = false;
      this.toastService.showSuccess('Configuración de rendimiento guardada exitosamente');
    }, 2000);
  }

  restaurarConfiguracionApp(): void {
    this.appConfigForm.patchValue({
      nombreHospital: 'Hospital General San Martín',
      codigoHospital: 'HOSP001',
      zonaHoraria: 'America/Argentina/Buenos_Aires',
      idioma: 'es',
      moneda: 'ARS',
      formatoFecha: 'dd/MM/yyyy'
    });
    this.toastService.showSuccess('Valores de configuración de la aplicación restaurados');
  }

  restaurarConfiguracionNotificaciones(): void {
    this.notificacionesForm.patchValue({
      emailNotificaciones: 'admin@hospital.com',
      telefonoNotificaciones: '+54 11 1234-5678',
      frecuenciaReportes: 'diario',
      horaReportes: '08:00',
      emailHabilitado: true,
      smsHabilitado: false,
      pushHabilitado: true,
      reportesAutomaticos: true
    });
    this.toastService.showSuccess('Valores de notificaciones restaurados');
  }

  restaurarConfiguracionSeguridad(): void {
    this.seguridadForm.patchValue({
      tiempoSesion: 30,
      intentosMaximos: 5,
      longitudMinima: 8,
      diasExpiracion: 90,
      autenticacionDosFactores: false,
      registroActividad: true,
      bloqueoIP: false,
      cifradoDatos: true
    });
    this.toastService.showSuccess('Valores de seguridad restaurados');
  }

  restaurarConfiguracionRendimiento(): void {
    this.rendimientoForm.patchValue({
      tiempoCache: 30,
      maximoRegistros: 50,
      tiempoBackup: 24,
      retencionLogs: 30,
      compresionDatos: true,
      optimizacionAutomatica: true,
      limpiezaAutomatica: false,
      monitoreoRendimiento: true
    });
    this.toastService.showSuccess('Valores de rendimiento restaurados');
  }

  reiniciarSistema(): void {
    this.loadingService.show('Reiniciando sistema...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Sistema reiniciado exitosamente');
    }, 3000);
  }

  limpiarCache(): void {
    this.loadingService.show('Limpiando caché...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Caché limpiado exitosamente');
    }, 2000);
  }

  exportarConfiguracion(): void {
    this.loadingService.show('Exportando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración exportada exitosamente');
    }, 2500);
  }

  restaurarValoresDefecto(): void {
    this.loadingService.show('Restaurando valores por defecto...');

    setTimeout(() => {
      this.inicializarFormularios();
      this.cargarConfiguracion();
      this.loadingService.hide();
      this.toastService.showSuccess('Valores por defecto restaurados exitosamente');
    }, 2000);
  }
}
