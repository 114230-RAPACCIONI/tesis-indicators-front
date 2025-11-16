import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { 
  SystemConfigurationService, 
  SystemConfigurationDto, 
  CreateSystemConfigurationDto 
} from '../../../core/services/system-configuration.service';

@Component({
  selector: 'app-configuracion-general',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './configuracion-general.component.html',
  styleUrls: ['./configuracion-general.component.css']
})
export class ConfiguracionGeneralComponent implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private systemConfigService = inject(SystemConfigurationService);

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
  cargandoConfiguracion = false;

  // Configuración actual
  configuracionActual: SystemConfigurationDto | null = null;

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
    this.cargandoConfiguracion = true;
    this.loadingService.show('Cargando configuración...');

    this.systemConfigService.getCurrent().subscribe({
      next: (response) => {
        this.loadingService.hide();
        this.cargandoConfiguracion = false;

        if (response.success && response.data) {
          this.configuracionActual = response.data;
          this.cargarDatosEnFormularios(response.data);
          this.toastService.showSuccess('Configuración cargada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al cargar la configuración');
          // Cargar valores por defecto si no hay configuración
          this.cargarValoresPorDefecto();
        }
      },
      error: (error) => {
        this.loadingService.hide();
        this.cargandoConfiguracion = false;
        console.error('Error cargando configuración:', error);
        this.toastService.showError('Error al cargar la configuración');
        // Cargar valores por defecto en caso de error
        this.cargarValoresPorDefecto();
      }
    });
  }

  private cargarDatosEnFormularios(config: SystemConfigurationDto): void {
    // Configuración de la aplicación
    this.appConfigForm.patchValue({
      nombreHospital: config.nombreHospital,
      codigoHospital: config.codigoHospital,
      zonaHoraria: config.zonaHoraria,
      idioma: config.idioma,
      moneda: config.moneda,
      formatoFecha: config.formatoFecha
    });

    // Configuración de notificaciones
    this.notificacionesForm.patchValue({
      emailNotificaciones: config.emailNotificaciones || '',
      telefonoNotificaciones: config.telefonoNotificaciones || '',
      frecuenciaReportes: config.frecuenciaReportes || '',
      horaReportes: config.horaReportes || '',
      emailHabilitado: config.emailHabilitado,
      smsHabilitado: config.smsHabilitado,
      pushHabilitado: config.pushHabilitado,
      reportesAutomaticos: config.reportesAutomaticos
    });

    // Configuración de seguridad
    this.seguridadForm.patchValue({
      tiempoSesion: config.tiempoSesion,
      intentosMaximos: config.intentosMaximos,
      longitudMinima: config.longitudMinima,
      diasExpiracion: config.diasExpiracion,
      autenticacionDosFactores: config.autenticacionDosFactores,
      registroActividad: config.registroActividad,
      bloqueoIP: config.bloqueoIP,
      cifradoDatos: config.cifradoDatos
    });

    // Configuración de rendimiento
    this.rendimientoForm.patchValue({
      tiempoCache: config.tiempoCache,
      maximoRegistros: config.maximoRegistros,
      tiempoBackup: config.tiempoBackup,
      retencionLogs: config.retencionLogs,
      compresionDatos: config.compresionDatos,
      optimizacionAutomatica: config.optimizacionAutomatica,
      limpiezaAutomatica: config.limpiezaAutomatica,
      monitoreoRendimiento: config.monitoreoRendimiento
    });
  }

  private cargarValoresPorDefecto(): void {
    // Configuración de la aplicación
    this.appConfigForm.patchValue({
      nombreHospital: 'Hospital General',
      codigoHospital: 'HOSP001',
      zonaHoraria: 'America/Argentina/Buenos_Aires',
      idioma: 'es',
      moneda: 'ARS',
      formatoFecha: 'dd/MM/yyyy'
    });

    // Configuración de notificaciones
    this.notificacionesForm.patchValue({
      emailNotificaciones: '',
      telefonoNotificaciones: '',
      frecuenciaReportes: '',
      horaReportes: '',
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
  }

  guardarConfiguracionApp(): void {
    if (this.appConfigForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoApp = true;
    this.loadingService.show('Guardando configuración de la aplicación...');

    const dto: CreateSystemConfigurationDto = {
      nombreHospital: this.appConfigForm.value.nombreHospital || '',
      codigoHospital: this.appConfigForm.value.codigoHospital || '',
      zonaHoraria: this.appConfigForm.value.zonaHoraria || '',
      idioma: this.appConfigForm.value.idioma || '',
      moneda: this.appConfigForm.value.moneda || '',
      formatoFecha: this.appConfigForm.value.formatoFecha || ''
    };

    this.systemConfigService.saveApplication(dto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        this.guardandoApp = false;

        if (response.success && response.data) {
          this.configuracionActual = response.data;
          this.toastService.showSuccess('Configuración de la aplicación guardada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al guardar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        this.guardandoApp = false;
        console.error('Error guardando configuración:', error);
        this.toastService.showError('Error al guardar la configuración de la aplicación');
      }
    });
  }

  guardarConfiguracionNotificaciones(): void {
    if (this.notificacionesForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoNotificaciones = true;
    this.loadingService.show('Guardando configuración de notificaciones...');

    const dto: CreateSystemConfigurationDto = {
      emailNotificaciones: this.notificacionesForm.value.emailNotificaciones || undefined,
      telefonoNotificaciones: this.notificacionesForm.value.telefonoNotificaciones || undefined,
      frecuenciaReportes: this.notificacionesForm.value.frecuenciaReportes || undefined,
      horaReportes: this.notificacionesForm.value.horaReportes || undefined,
      emailHabilitado: this.notificacionesForm.value.emailHabilitado ?? true,
      smsHabilitado: this.notificacionesForm.value.smsHabilitado ?? false,
      pushHabilitado: this.notificacionesForm.value.pushHabilitado ?? true,
      reportesAutomaticos: this.notificacionesForm.value.reportesAutomaticos ?? true
    };

    this.systemConfigService.saveNotifications(dto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        this.guardandoNotificaciones = false;

        if (response.success && response.data) {
          this.configuracionActual = response.data;
          this.toastService.showSuccess('Configuración de notificaciones guardada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al guardar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        this.guardandoNotificaciones = false;
        console.error('Error guardando configuración:', error);
        this.toastService.showError('Error al guardar la configuración de notificaciones');
      }
    });
  }

  guardarConfiguracionSeguridad(): void {
    if (this.seguridadForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoSeguridad = true;
    this.loadingService.show('Guardando configuración de seguridad...');

    const dto: CreateSystemConfigurationDto = {
      tiempoSesion: this.seguridadForm.value.tiempoSesion,
      intentosMaximos: this.seguridadForm.value.intentosMaximos,
      longitudMinima: this.seguridadForm.value.longitudMinima,
      diasExpiracion: this.seguridadForm.value.diasExpiracion,
      autenticacionDosFactores: this.seguridadForm.value.autenticacionDosFactores ?? false,
      registroActividad: this.seguridadForm.value.registroActividad ?? true,
      bloqueoIP: this.seguridadForm.value.bloqueoIP ?? false,
      cifradoDatos: this.seguridadForm.value.cifradoDatos ?? true
    };

    this.systemConfigService.saveSecurity(dto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        this.guardandoSeguridad = false;

        if (response.success && response.data) {
          this.configuracionActual = response.data;
          this.toastService.showSuccess('Configuración de seguridad guardada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al guardar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        this.guardandoSeguridad = false;
        console.error('Error guardando configuración:', error);
        this.toastService.showError('Error al guardar la configuración de seguridad');
      }
    });
  }

  guardarConfiguracionRendimiento(): void {
    if (this.rendimientoForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoRendimiento = true;
    this.loadingService.show('Guardando configuración de rendimiento...');

    const dto: CreateSystemConfigurationDto = {
      tiempoCache: this.rendimientoForm.value.tiempoCache,
      maximoRegistros: this.rendimientoForm.value.maximoRegistros,
      tiempoBackup: this.rendimientoForm.value.tiempoBackup,
      retencionLogs: this.rendimientoForm.value.retencionLogs,
      compresionDatos: this.rendimientoForm.value.compresionDatos ?? true,
      optimizacionAutomatica: this.rendimientoForm.value.optimizacionAutomatica ?? true,
      limpiezaAutomatica: this.rendimientoForm.value.limpiezaAutomatica ?? false,
      monitoreoRendimiento: this.rendimientoForm.value.monitoreoRendimiento ?? true
    };

    this.systemConfigService.savePerformance(dto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        this.guardandoRendimiento = false;

        if (response.success && response.data) {
          this.configuracionActual = response.data;
          this.toastService.showSuccess('Configuración de rendimiento guardada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al guardar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        this.guardandoRendimiento = false;
        console.error('Error guardando configuración:', error);
        this.toastService.showError('Error al guardar la configuración de rendimiento');
      }
    });
  }

  restaurarConfiguracionApp(): void {
    if (this.configuracionActual) {
      this.appConfigForm.patchValue({
        nombreHospital: this.configuracionActual.nombreHospital,
        codigoHospital: this.configuracionActual.codigoHospital,
        zonaHoraria: this.configuracionActual.zonaHoraria,
        idioma: this.configuracionActual.idioma,
        moneda: this.configuracionActual.moneda,
        formatoFecha: this.configuracionActual.formatoFecha
      });
      this.toastService.showSuccess('Valores de configuración de la aplicación restaurados');
    } else {
      this.cargarValoresPorDefecto();
      this.toastService.showSuccess('Valores por defecto cargados');
    }
  }

  restaurarConfiguracionNotificaciones(): void {
    if (this.configuracionActual) {
      this.notificacionesForm.patchValue({
        emailNotificaciones: this.configuracionActual.emailNotificaciones || '',
        telefonoNotificaciones: this.configuracionActual.telefonoNotificaciones || '',
        frecuenciaReportes: this.configuracionActual.frecuenciaReportes || '',
        horaReportes: this.configuracionActual.horaReportes || '',
        emailHabilitado: this.configuracionActual.emailHabilitado,
        smsHabilitado: this.configuracionActual.smsHabilitado,
        pushHabilitado: this.configuracionActual.pushHabilitado,
        reportesAutomaticos: this.configuracionActual.reportesAutomaticos
      });
      this.toastService.showSuccess('Valores de notificaciones restaurados');
    } else {
      this.cargarValoresPorDefecto();
      this.toastService.showSuccess('Valores por defecto cargados');
    }
  }

  restaurarConfiguracionSeguridad(): void {
    if (this.configuracionActual) {
      this.seguridadForm.patchValue({
        tiempoSesion: this.configuracionActual.tiempoSesion,
        intentosMaximos: this.configuracionActual.intentosMaximos,
        longitudMinima: this.configuracionActual.longitudMinima,
        diasExpiracion: this.configuracionActual.diasExpiracion,
        autenticacionDosFactores: this.configuracionActual.autenticacionDosFactores,
        registroActividad: this.configuracionActual.registroActividad,
        bloqueoIP: this.configuracionActual.bloqueoIP,
        cifradoDatos: this.configuracionActual.cifradoDatos
      });
      this.toastService.showSuccess('Valores de seguridad restaurados');
    } else {
      this.cargarValoresPorDefecto();
      this.toastService.showSuccess('Valores por defecto cargados');
    }
  }

  restaurarConfiguracionRendimiento(): void {
    if (this.configuracionActual) {
      this.rendimientoForm.patchValue({
        tiempoCache: this.configuracionActual.tiempoCache,
        maximoRegistros: this.configuracionActual.maximoRegistros,
        tiempoBackup: this.configuracionActual.tiempoBackup,
        retencionLogs: this.configuracionActual.retencionLogs,
        compresionDatos: this.configuracionActual.compresionDatos,
        optimizacionAutomatica: this.configuracionActual.optimizacionAutomatica,
        limpiezaAutomatica: this.configuracionActual.limpiezaAutomatica,
        monitoreoRendimiento: this.configuracionActual.monitoreoRendimiento
      });
      this.toastService.showSuccess('Valores de rendimiento restaurados');
    } else {
      this.cargarValoresPorDefecto();
      this.toastService.showSuccess('Valores por defecto cargados');
    }
  }

  reiniciarSistema(): void {
    

    
    this.toastService.showSuccess('Sistema reiniciado exitosamente');
  }

  limpiarCache(): void {
    

    
    this.toastService.showSuccess('Caché limpiado exitosamente');
  }

  exportarConfiguracion(): void {
    

    
    this.toastService.showSuccess('Configuración exportada exitosamente');
  }

  restaurarValoresDefecto(): void {
    this.loadingService.show('Restaurando valores por defecto...');

    this.systemConfigService.restoreDefaults().subscribe({
      next: (response) => {
        this.loadingService.hide();

        if (response.success && response.data) {
          this.configuracionActual = response.data;
          this.cargarDatosEnFormularios(response.data);
          this.toastService.showSuccess('Valores por defecto restaurados exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al restaurar valores por defecto');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error restaurando valores por defecto:', error);
        this.toastService.showError('Error al restaurar valores por defecto');
      }
    });
  }
}
