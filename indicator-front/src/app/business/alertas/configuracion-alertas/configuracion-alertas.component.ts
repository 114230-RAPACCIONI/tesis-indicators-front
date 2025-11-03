import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { 
  AlertConfigurationService, 
  AlertConfigurationDto, 
  CreateAlertConfigurationDto, 
  UpdateAlertConfigurationDto, 
  AlertType, 
  AlertSeverity,
  GeneralConfigurationDto,
  CreateGeneralConfigurationDto,
  NotificationConfigurationDto,
  CreateNotificationConfigurationDto,
  TestNotificationDto
} from '../../../core/services/alert-configuration.service';
import { 
  NotificationTemplateService, 
  NotificationTemplateDto, 
  CreateNotificationTemplateDto, 
  UpdateNotificationTemplateDto,
  NotificationTemplateType,
  NotificationChannel
} from '../../../core/services/notification-template.service';
import { AreaService } from '../../../core/services/area.service';
import { IndicatorService } from '../../../core/services/indicator.service';

// Interfaces para compatibilidad con el HTML existente
interface Umbral {
  id: number;
  indicador: string;
  area: string;
  critico: number;
  alto: number;
  medio: number;
  bajo: number;
  notificaciones: boolean;
  autoEscalacion: boolean;
  activo: boolean;
}

// Interface para compatibilidad con el HTML existente
interface Plantilla {
  id: number;
  nombre: string;
  tipo: 'email' | 'sms' | 'push' | 'webhook';
  asunto: string;
  contenido: string;
  variables: string[];
}

// Interfaces para datos dinámicos
interface Area {
  id: number;
  name: string;
}

interface Indicator {
  id: number;
  name: string;
  areaId: number;
}

@Component({
  selector: 'app-configuracion-alertas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './configuracion-alertas.component.html',
  styleUrls: ['./configuracion-alertas.component.css']
})
export class ConfiguracionAlertasComponent implements OnInit {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);
  private alertConfigService = inject(AlertConfigurationService);
  private templateService = inject(NotificationTemplateService);
  private areaService = inject(AreaService);
  private indicatorService = inject(IndicatorService);

  configuracionGeneralForm = new FormGroup({
    activarAlertas: new FormControl<boolean>(true),
    frecuenciaVerificacion: new FormControl<number>(15, [Validators.required, Validators.min(1), Validators.max(1440)]),
    retencionAlertas: new FormControl<number>(90, [Validators.required, Validators.min(1), Validators.max(365)]),
    autoEscalacion: new FormControl<boolean>(true),
    tiempoEscalacion: new FormControl<number>(24, [Validators.required, Validators.min(1), Validators.max(168)]),
    modoPrueba: new FormControl<boolean>(false)
  });

  notificacionesForm = new FormGroup({
    notificacionesEmail: new FormControl<boolean>(true),
    notificacionesSMS: new FormControl<boolean>(false),
    notificacionesPush: new FormControl<boolean>(true),
    notificacionesWebhook: new FormControl<boolean>(false),
    emailDestinatarios: new FormControl<string>('admin@hospital.com, director@hospital.com'),
    telefonosSMS: new FormControl<string>(''),
    urlWebhook: new FormControl<string>(''),
    horarioNotificaciones: new FormControl<string>('24h')
  });

  // Datos dinámicos
  umbrales: Umbral[] = [];
  plantillas: Plantilla[] = [];
  plantillasReales: NotificationTemplateDto[] = [];
  areas: Area[] = [];
  indicadores: Indicator[] = [];
  configuraciones: AlertConfigurationDto[] = [];
  
  // Opciones para formularios
  alertTypes = Object.values(AlertType);
  alertSeverities = Object.values(AlertSeverity);
  
  // Estados de carga
  cargandoConfiguraciones = false;
  cargandoAreas = false;
  cargandoIndicadores = false;
  cargandoPlantillas = false;

  ngOnInit(): void {
    this.cargarConfiguracion();
    this.cargarDatosDinamicos();
    this.cargarUmbrales();
    this.cargarPlantillas();
    this.cargarConfiguracionesGuardadas();
  }

  cargarConfiguracion(): void {
    this.loadingService.show('Cargando configuración...');
    
    // Cargar configuraciones reales del backend
    this.alertConfigService.getAll().subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.configuraciones = response.data;
          this.umbrales = this.convertirConfiguracionesAUmbrales(response.data);
          this.toastService.showSuccess('Configuración cargada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al cargar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error cargando configuración:', error);
        this.toastService.showError('Error al cargar la configuración');
      }
    });
  }

  cargarDatosDinamicos(): void {
    this.cargarAreas();
    this.cargarIndicadores();
    this.cargarConfiguraciones();
  }

  cargarAreas(): void {
    this.cargandoAreas = true;
    this.areaService.getAllAreas().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.areas = response.data.map(area => ({
            id: area.id,
            name: area.name
          }));
        }
        this.cargandoAreas = false;
      },
      error: (error) => {
        console.error('Error cargando áreas:', error);
        this.cargandoAreas = false;
        this.toastService.showError('Error al cargar las áreas');
      }
    });
  }

  cargarIndicadores(): void {
    this.cargandoIndicadores = true;
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.indicadores = response.data
            .filter(indicator => indicator.id !== undefined)
            .map(indicator => ({
              id: indicator.id!,
              name: indicator.name,
              areaId: indicator.area?.id || 0
            }));
        }
        this.cargandoIndicadores = false;
      },
      error: (error) => {
        console.error('Error cargando indicadores:', error);
        this.cargandoIndicadores = false;
        this.toastService.showError('Error al cargar los indicadores');
      }
    });
  }

  cargarConfiguraciones(): void {
    this.cargandoConfiguraciones = true;
    this.alertConfigService.getAll().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.configuraciones = response.data;
          // Convertir configuraciones a umbrales para compatibilidad
          this.umbrales = this.convertirConfiguracionesAUmbrales(response.data);
          console.log('Configuraciones cargadas:', this.configuraciones);
        } else {
          this.toastService.showError(response.message || 'Error al cargar las configuraciones');
        }
        this.cargandoConfiguraciones = false;
      },
      error: (error) => {
        console.error('Error cargando configuraciones:', error);
        this.cargandoConfiguraciones = false;
        this.toastService.showError('Error al cargar las configuraciones');
        // Usar datos simulados como fallback solo en caso de error
        this.umbrales = this.generarUmbralesSimulados();
        console.warn('Usando umbrales simulados como fallback debido a error de conexión');
      }
    });
  }

  private convertirConfiguracionesAUmbrales(configuraciones: AlertConfigurationDto[]): Umbral[] {
    return configuraciones.map(config => ({
      id: config.id,
      indicador: config.indicatorName || 'Indicador',
      area: config.areaName || 'Área',
      critico: config.maxThreshold || 0,
      alto: config.maxThreshold ? config.maxThreshold * 0.8 : 0,
      medio: config.maxThreshold ? config.maxThreshold * 0.6 : 0,
      bajo: config.maxThreshold ? config.maxThreshold * 0.4 : 0,
      notificaciones: config.autoNotify,
      autoEscalacion: config.escalationHours ? config.escalationHours > 0 : false,
      activo: config.isActive
    }));
  }

  // Método para actualizar el estado de un umbral en tiempo real
  actualizarEstadoUmbral(umbral: Umbral, campo: keyof Umbral, valor: any): void {
    // Actualizar el umbral localmente
    (umbral as any)[campo] = valor;
    
    // Encontrar la configuración correspondiente
    const configuracion = this.configuraciones.find(c => c.id === umbral.id);
    if (!configuracion) return;

    // Crear DTO de actualización
    const updateDto: UpdateAlertConfigurationDto = {
      isActive: campo === 'activo' ? valor : configuracion.isActive,
      autoNotify: campo === 'notificaciones' ? valor : configuracion.autoNotify,
      escalationHours: campo === 'autoEscalacion' ? (valor ? 24 : undefined) : configuracion.escalationHours
    };

    // Actualizar en el backend
    this.alertConfigService.update(umbral.id, updateDto).subscribe({
      next: (response) => {
        if (response.success) {
          console.log(`Umbral ${umbral.indicador} actualizado: ${campo} = ${valor}`);
        } else {
          this.toastService.showError('Error al actualizar el umbral');
          // Revertir cambio local
          (umbral as any)[campo] = !valor;
        }
      },
      error: (error) => {
        console.error('Error actualizando umbral:', error);
        this.toastService.showError('Error al actualizar el umbral');
        // Revertir cambio local
        (umbral as any)[campo] = !valor;
      }
    });
  }

  guardarConfiguracionGeneral(): void {
    if (this.configuracionGeneralForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.loadingService.show('Guardando configuración general...');
    
    const configDto: CreateGeneralConfigurationDto = {
      activarAlertas: this.configuracionGeneralForm.value.activarAlertas || true,
      frecuenciaVerificacion: this.configuracionGeneralForm.value.frecuenciaVerificacion || 15,
      retencionAlertas: this.configuracionGeneralForm.value.retencionAlertas || 90,
      autoEscalacion: this.configuracionGeneralForm.value.autoEscalacion || true,
      tiempoEscalacion: this.configuracionGeneralForm.value.tiempoEscalacion || 24,
      modoPrueba: this.configuracionGeneralForm.value.modoPrueba || false
    };
    
    this.alertConfigService.saveGeneralConfiguration(configDto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.toastService.showSuccess('Configuración general guardada exitosamente');
          console.log('Configuración guardada:', response.data);
        } else {
          this.toastService.showError(response.message || 'Error al guardar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error guardando configuración general:', error);
        this.toastService.showError('Error al guardar la configuración general');
      }
    });
  }

  restaurarConfiguracionGeneral(): void {
    this.loadingService.show('Restaurando valores...');
    
    this.alertConfigService.restoreGeneralConfiguration().subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          // Actualizar el formulario con los valores restaurados
          this.configuracionGeneralForm.patchValue({
            activarAlertas: response.data.activarAlertas,
            frecuenciaVerificacion: response.data.frecuenciaVerificacion,
            retencionAlertas: response.data.retencionAlertas,
            autoEscalacion: response.data.autoEscalacion,
            tiempoEscalacion: response.data.tiempoEscalacion,
            modoPrueba: response.data.modoPrueba
          });
          this.toastService.showSuccess('Valores restaurados exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al restaurar los valores');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error restaurando configuración general:', error);
        this.toastService.showError('Error al restaurar la configuración general');
      }
    });
  }

  cargarUmbrales(): void {
    // Los umbrales se cargan desde cargarConfiguraciones() que obtiene datos reales del backend
    // Solo usamos datos simulados como último recurso si no hay datos reales disponibles
    if (this.umbrales.length === 0 && this.configuraciones.length === 0) {
      console.warn('No hay configuraciones disponibles, usando datos de ejemplo como fallback');
      this.umbrales = this.generarUmbralesSimulados();
    }
  }

  agregarUmbral(): void {
    // Crear una nueva configuración de alerta
    const nuevaConfiguracion: CreateAlertConfigurationDto = {
      indicatorId: 1, // Por defecto, se puede cambiar
      areaId: 1,
      alertType: AlertType.ThresholdExceeded,
      defaultSeverity: AlertSeverity.Medium,
      minThreshold: 0,
      maxThreshold: 100,
      isActive: true,
      autoNotify: true,
      sendEmail: false,
      escalationHours: 24,
      description: 'Nueva configuración de alerta'
    };

    this.loadingService.show('Creando nueva configuración...');
    
    this.alertConfigService.create(nuevaConfiguracion).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.toastService.showSuccess('Configuración creada exitosamente');
          this.cargarConfiguraciones(); // Recargar la lista
        } else {
          this.toastService.showError(response.message || 'Error al crear la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error creando configuración:', error);
        this.toastService.showError('Error al crear la configuración');
      }
    });
  }

  editarUmbral(umbral: Umbral): void {
    // Encontrar la configuración correspondiente
    const configuracion = this.configuraciones.find(c => c.id === umbral.id);
    if (!configuracion) {
      this.toastService.showError('No se encontró la configuración');
      return;
    }

    // Crear DTO de actualización
    const updateDto: UpdateAlertConfigurationDto = {
      alertType: configuracion.alertType,
      defaultSeverity: configuracion.defaultSeverity,
      minThreshold: configuracion.minThreshold,
      maxThreshold: configuracion.maxThreshold,
      isActive: umbral.activo,
      autoNotify: umbral.notificaciones,
      sendEmail: configuracion.sendEmail,
      escalationHours: umbral.autoEscalacion ? 24 : undefined,
      description: `Configuración actualizada para ${umbral.indicador}`
    };

    this.loadingService.show('Actualizando configuración...');
    
    this.alertConfigService.update(umbral.id, updateDto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.toastService.showSuccess(`Configuración de ${umbral.indicador} actualizada exitosamente`);
          this.cargarConfiguraciones(); // Recargar la lista
        } else {
          this.toastService.showError(response.message || 'Error al actualizar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error actualizando configuración:', error);
        this.toastService.showError('Error al actualizar la configuración');
      }
    });
  }

  eliminarUmbral(umbral: Umbral): void {
    this.loadingService.show('Eliminando configuración...');
    
    this.alertConfigService.delete(umbral.id).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.umbrales = this.umbrales.filter(u => u.id !== umbral.id);
          this.configuraciones = this.configuraciones.filter(c => c.id !== umbral.id);
          this.toastService.showSuccess('Configuración eliminada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al eliminar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error eliminando configuración:', error);
        this.toastService.showError('Error al eliminar la configuración');
      }
    });
  }

  importarUmbrales(): void {
    // Crear input file para seleccionar archivo
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.loadingService.show('Importando configuración...');
        
        const reader = new FileReader();
        reader.onload = (e: any) => {
          try {
            const data = JSON.parse(e.target.result);
            console.log('Datos importados:', data);
            
            // Procesar cada configuración importada
            if (data.configuraciones && Array.isArray(data.configuraciones)) {
              let importadas = 0;
              let errores = 0;
              
              data.configuraciones.forEach((config: CreateAlertConfigurationDto) => {
                this.alertConfigService.create(config).subscribe({
                  next: (response) => {
                    if (response.success) {
                      importadas++;
                    } else {
                      errores++;
                    }
                    
                    // Verificar si terminamos de procesar todas
                    if (importadas + errores === data.configuraciones.length) {
                      this.loadingService.hide();
                      this.toastService.showSuccess(`Importación completada: ${importadas} exitosas, ${errores} errores`);
                      this.cargarConfiguraciones(); // Recargar la lista
                    }
                  },
                  error: (error) => {
                    errores++;
                    if (importadas + errores === data.configuraciones.length) {
                      this.loadingService.hide();
                      this.toastService.showSuccess(`Importación completada: ${importadas} exitosas, ${errores} errores`);
                      this.cargarConfiguraciones();
                    }
                  }
                });
              });
            } else {
              this.loadingService.hide();
              this.toastService.showError('Formato de archivo inválido');
            }
          } catch (error) {
            this.loadingService.hide();
            this.toastService.showError('Error al procesar el archivo');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  exportarUmbrales(): void {
    this.loadingService.show('Exportando configuración...');
    
    // Preparar datos para exportar usando las configuraciones reales del backend
    const dataToExport = {
      configuracionGeneral: this.configuracionGeneralForm.value,
      notificaciones: this.notificacionesForm.value,
      configuraciones: this.configuraciones.map(config => ({
        indicatorId: config.indicatorId,
        areaId: config.areaId,
        alertType: config.alertType,
        defaultSeverity: config.defaultSeverity,
        minThreshold: config.minThreshold,
        maxThreshold: config.maxThreshold,
        isActive: config.isActive,
        autoNotify: config.autoNotify,
        sendEmail: config.sendEmail,
        escalationHours: config.escalationHours,
        description: config.description
      })),
      plantillas: this.plantillasReales.map(plantilla => ({
        name: plantilla.name,
        type: plantilla.type,
        channel: plantilla.channel,
        subject: plantilla.subject,
        content: plantilla.content,
        variables: plantilla.variables,
        isActive: plantilla.isActive,
        isSystemTemplate: plantilla.isSystemTemplate,
        description: plantilla.description
      })),
      fechaExportacion: new Date().toISOString(),
      version: '1.0'
    };
    
    // Crear y descargar archivo
    const dataStr = JSON.stringify(dataToExport, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `configuracion-alertas-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    
    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess(`Configuración exportada exitosamente (${this.configuraciones.length} configuraciones)`);
    }, 500);
  }

  guardarNotificaciones(): void {
    if (this.notificacionesForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.loadingService.show('Guardando configuración de notificaciones...');
    
    const configDto: CreateNotificationConfigurationDto = {
      notificacionesEmail: this.notificacionesForm.value.notificacionesEmail || false,
      notificacionesSMS: this.notificacionesForm.value.notificacionesSMS || false,
      notificacionesPush: this.notificacionesForm.value.notificacionesPush || false,
      notificacionesWebhook: this.notificacionesForm.value.notificacionesWebhook || false,
      emailDestinatarios: this.notificacionesForm.value.emailDestinatarios || '',
      telefonosSMS: this.notificacionesForm.value.telefonosSMS || '',
      urlWebhook: this.notificacionesForm.value.urlWebhook || '',
      horarioNotificaciones: this.notificacionesForm.value.horarioNotificaciones || '24h'
    };
    
    this.alertConfigService.saveNotificationConfiguration(configDto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.toastService.showSuccess('Configuración de notificaciones guardada exitosamente');
          console.log('Configuración de notificaciones guardada:', response.data);
        } else {
          this.toastService.showError(response.message || 'Error al guardar la configuración');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error guardando configuración de notificaciones:', error);
        this.toastService.showError('Error al guardar la configuración de notificaciones');
      }
    });
  }

  restaurarNotificaciones(): void {
    this.loadingService.show('Restaurando notificaciones...');
    
    this.alertConfigService.restoreNotificationConfiguration().subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          // Actualizar el formulario con los valores restaurados
          this.notificacionesForm.patchValue({
            notificacionesEmail: response.data.notificacionesEmail,
            notificacionesSMS: response.data.notificacionesSMS,
            notificacionesPush: response.data.notificacionesPush,
            notificacionesWebhook: response.data.notificacionesWebhook,
            emailDestinatarios: response.data.emailDestinatarios,
            telefonosSMS: response.data.telefonosSMS,
            urlWebhook: response.data.urlWebhook,
            horarioNotificaciones: response.data.horarioNotificaciones
          });
          this.toastService.showSuccess('Valores de notificaciones restaurados exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al restaurar los valores');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error restaurando configuración de notificaciones:', error);
        this.toastService.showError('Error al restaurar la configuración de notificaciones');
      }
    });
  }

  probarNotificaciones(): void {
    this.loadingService.show('Enviando notificación de prueba...');
    
    const configuracion = this.notificacionesForm.value;
    
    // Validar que al menos un tipo de notificación esté habilitado
    if (!configuracion.notificacionesEmail && !configuracion.notificacionesSMS && 
        !configuracion.notificacionesPush && !configuracion.notificacionesWebhook) {
      this.loadingService.hide();
      this.toastService.showError('Debe habilitar al menos un tipo de notificación');
      return;
    }
    
    // Determinar qué tipo de notificación probar
    let tipoNotificacion = 'email'; // Por defecto
    if (configuracion.notificacionesEmail) tipoNotificacion = 'email';
    else if (configuracion.notificacionesSMS) tipoNotificacion = 'sms';
    else if (configuracion.notificacionesPush) tipoNotificacion = 'push';
    else if (configuracion.notificacionesWebhook) tipoNotificacion = 'webhook';
    
    const testDto: TestNotificationDto = {
      tipoNotificacion: tipoNotificacion,
      mensajePrueba: 'Esta es una notificación de prueba del sistema de alertas hospitalarias.',
      destinatario: tipoNotificacion === 'email' ? configuracion.emailDestinatarios?.split(',')[0]?.trim() : 
                   tipoNotificacion === 'sms' ? configuracion.telefonosSMS?.split(',')[0]?.trim() : undefined
    };
    
    this.alertConfigService.testNotification(testDto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.toastService.showSuccess(response.message || 'Notificación de prueba enviada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al enviar la notificación de prueba');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error enviando notificación de prueba:', error);
        this.toastService.showError('Error al enviar la notificación de prueba');
      }
    });
  }

  cargarPlantillas(): void {
    this.cargandoPlantillas = true;
    
    this.templateService.getAll().subscribe({
      next: (response) => {
        this.cargandoPlantillas = false;
        if (response.success && response.data) {
          this.plantillasReales = response.data;
          // Convertir plantillas reales a formato compatible con el HTML
          this.plantillas = this.convertirPlantillasRealesAFormatoCompatible(response.data);
          this.toastService.showSuccess(`Plantillas cargadas exitosamente (${response.data.length} plantillas)`);
          console.log('Plantillas cargadas:', this.plantillasReales);
        } else {
          this.toastService.showError(response.message || 'Error al cargar las plantillas');
          // Usar datos simulados como fallback solo en caso de error
          this.plantillas = this.generarPlantillasSimuladas();
          console.warn('Usando plantillas simuladas como fallback debido a error del backend');
        }
      },
      error: (error) => {
        this.cargandoPlantillas = false;
        console.error('Error cargando plantillas:', error);
        this.toastService.showError('Error al cargar las plantillas');
        // Usar datos simulados como fallback solo en caso de error
        this.plantillas = this.generarPlantillasSimuladas();
        console.warn('Usando plantillas simuladas como fallback debido a error de conexión');
      }
    });
  }

  cargarConfiguracionesGuardadas(): void {
    // Cargar configuración general desde el backend
    this.alertConfigService.getGeneralConfiguration().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.configuracionGeneralForm.patchValue({
            activarAlertas: response.data.activarAlertas,
            frecuenciaVerificacion: response.data.frecuenciaVerificacion,
            retencionAlertas: response.data.retencionAlertas,
            autoEscalacion: response.data.autoEscalacion,
            tiempoEscalacion: response.data.tiempoEscalacion,
            modoPrueba: response.data.modoPrueba
          });
          console.log('Configuración general cargada:', response.data);
        }
      },
      error: (error) => {
        console.error('Error cargando configuración general:', error);
      }
    });

    // Cargar configuración de notificaciones desde el backend
    this.alertConfigService.getNotificationConfiguration().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.notificacionesForm.patchValue({
            notificacionesEmail: response.data.notificacionesEmail,
            notificacionesSMS: response.data.notificacionesSMS,
            notificacionesPush: response.data.notificacionesPush,
            notificacionesWebhook: response.data.notificacionesWebhook,
            emailDestinatarios: response.data.emailDestinatarios,
            telefonosSMS: response.data.telefonosSMS,
            urlWebhook: response.data.urlWebhook,
            horarioNotificaciones: response.data.horarioNotificaciones
          });
          console.log('Configuración de notificaciones cargada:', response.data);
        }
      },
      error: (error) => {
        console.error('Error cargando configuración de notificaciones:', error);
      }
    });
  }

  agregarPlantilla(): void {
    // Crear una nueva plantilla por defecto
    const nuevaPlantilla: CreateNotificationTemplateDto = {
      name: 'Nueva Plantilla',
      type: NotificationTemplateType.ThresholdAlert,
      channel: NotificationChannel.Email,
      subject: 'Nueva Alerta: {indicador}',
      content: 'Se ha detectado una nueva alerta en el indicador {indicador} del área {area}. Valor actual: {valor}.',
      variables: JSON.stringify(['{indicador}', '{area}', '{valor}', '{fecha}']),
      isActive: true,
      isSystemTemplate: false,
      description: 'Plantilla creada desde el sistema'
    };

    this.loadingService.show('Creando nueva plantilla...');
    
    this.templateService.create(nuevaPlantilla).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.toastService.showSuccess('Plantilla creada exitosamente');
          this.cargarPlantillas(); // Recargar la lista
        } else {
          this.toastService.showError(response.message || 'Error al crear la plantilla');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error creando plantilla:', error);
        this.toastService.showError('Error al crear la plantilla');
      }
    });
  }

  editarPlantilla(plantilla: Plantilla): void {
    // Encontrar la plantilla real correspondiente
    const plantillaReal = this.plantillasReales.find(p => p.id === plantilla.id);
    if (!plantillaReal) {
      this.toastService.showError('No se encontró la plantilla');
      return;
    }

    // Crear DTO de actualización
    const updateDto: UpdateNotificationTemplateDto = {
      name: plantilla.nombre,
      type: this.convertirTipoStringAEnum(plantilla.tipo),
      channel: this.convertirCanalStringAEnum(plantilla.tipo),
      subject: plantilla.asunto,
      content: plantilla.contenido,
      variables: JSON.stringify(plantilla.variables),
      isActive: true,
      isSystemTemplate: plantillaReal.isSystemTemplate,
      description: `Plantilla editada: ${plantilla.nombre}`
    };

    this.loadingService.show('Actualizando plantilla...');
    
    this.templateService.update(plantilla.id, updateDto).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success && response.data) {
          this.toastService.showSuccess(`Plantilla ${plantilla.nombre} actualizada exitosamente`);
          this.cargarPlantillas(); // Recargar la lista
        } else {
          this.toastService.showError(response.message || 'Error al actualizar la plantilla');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error actualizando plantilla:', error);
        this.toastService.showError('Error al actualizar la plantilla');
      }
    });
  }

  eliminarPlantilla(plantilla: Plantilla): void {
    // Verificar si es una plantilla del sistema
    const plantillaReal = this.plantillasReales.find(p => p.id === plantilla.id);
    if (plantillaReal?.isSystemTemplate) {
      this.toastService.showError('No se puede eliminar una plantilla del sistema');
      return;
    }

    this.loadingService.show('Eliminando plantilla...');
    
    this.templateService.delete(plantilla.id).subscribe({
      next: (response) => {
        this.loadingService.hide();
        if (response.success) {
          this.plantillas = this.plantillas.filter(p => p.id !== plantilla.id);
          this.plantillasReales = this.plantillasReales.filter(p => p.id !== plantilla.id);
          this.toastService.showSuccess('Plantilla eliminada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al eliminar la plantilla');
        }
      },
      error: (error) => {
        this.loadingService.hide();
        console.error('Error eliminando plantilla:', error);
        this.toastService.showError('Error al eliminar la plantilla');
      }
    });
  }

  importarPlantillas(): void {
    // Crear input file para seleccionar archivo
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        this.loadingService.show('Importando plantillas...');
        
        const reader = new FileReader();
        reader.onload = (e: any) => {
          try {
            const data = JSON.parse(e.target.result);
            console.log('Datos de plantillas importados:', data);
            
            // Procesar cada plantilla importada
            if (data.plantillas && Array.isArray(data.plantillas)) {
              let importadas = 0;
              let errores = 0;
              
              data.plantillas.forEach((plantilla: CreateNotificationTemplateDto) => {
                this.templateService.create(plantilla).subscribe({
                  next: (response) => {
                    if (response.success) {
                      importadas++;
                    } else {
                      errores++;
                    }
                    
                    // Verificar si terminamos de procesar todas
                    if (importadas + errores === data.plantillas.length) {
                      this.loadingService.hide();
                      this.toastService.showSuccess(`Importación completada: ${importadas} exitosas, ${errores} errores`);
                      this.cargarPlantillas(); // Recargar la lista
                    }
                  },
                  error: (error) => {
                    errores++;
                    if (importadas + errores === data.plantillas.length) {
                      this.loadingService.hide();
                      this.toastService.showSuccess(`Importación completada: ${importadas} exitosas, ${errores} errores`);
                      this.cargarPlantillas();
                    }
                  }
                });
              });
            } else {
              this.loadingService.hide();
              this.toastService.showError('Formato de archivo inválido');
            }
          } catch (error) {
            this.loadingService.hide();
            this.toastService.showError('Error al procesar el archivo');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  }

  /**
   * Genera datos simulados de umbrales como fallback cuando el backend no está disponible
   * SOLO PARA CASOS DE ERROR - NO USAR EN PRODUCCIÓN NORMAL
   */
  private generarUmbralesSimulados(): Umbral[] {
    return [
      {
        id: 1,
        indicador: 'Tasa de Cesáreas',
        area: 'Maternidad',
        critico: 30.0,
        alto: 25.0,
        medio: 20.0,
        bajo: 15.0,
        notificaciones: true,
        autoEscalacion: true,
        activo: true
      },
      {
        id: 2,
        indicador: 'Mortalidad Materna',
        area: 'Maternidad',
        critico: 200.0,
        alto: 150.0,
        medio: 100.0,
        bajo: 50.0,
        notificaciones: true,
        autoEscalacion: true,
        activo: true
      },
      {
        id: 3,
        indicador: 'Ocupación UCI',
        area: 'UCI Neonatal',
        critico: 95.0,
        alto: 90.0,
        medio: 80.0,
        bajo: 70.0,
        notificaciones: true,
        autoEscalacion: false,
        activo: true
      },
      {
        id: 4,
        indicador: 'Tasa de Infección',
        area: 'Quirúrgico',
        critico: 8.0,
        alto: 6.0,
        medio: 4.0,
        bajo: 2.0,
        notificaciones: true,
        autoEscalacion: true,
        activo: true
      },
      {
        id: 5,
        indicador: 'Tiempo de Estancia',
        area: 'Neonatología',
        critico: 5.0,
        alto: 4.0,
        medio: 3.0,
        bajo: 2.0,
        notificaciones: false,
        autoEscalacion: false,
        activo: false
      }
    ];
  }

  private convertirPlantillasRealesAFormatoCompatible(plantillasReales: NotificationTemplateDto[]): Plantilla[] {
    return plantillasReales.map(plantilla => ({
      id: plantilla.id,
      nombre: plantilla.name,
      tipo: this.convertirCanalEnumAString(plantilla.channel),
      asunto: plantilla.subject || '',
      contenido: plantilla.content,
      variables: plantilla.variables ? JSON.parse(plantilla.variables) : []
    }));
  }

  private convertirCanalEnumAString(channel: NotificationChannel): 'email' | 'sms' | 'push' | 'webhook' {
    switch (channel) {
      case NotificationChannel.Email:
        return 'email';
      case NotificationChannel.SMS:
        return 'sms';
      case NotificationChannel.Push:
        return 'push';
      case NotificationChannel.Webhook:
        return 'webhook';
      default:
        return 'email';
    }
  }

  private convertirCanalStringAEnum(tipo: string): NotificationChannel {
    switch (tipo) {
      case 'email':
        return NotificationChannel.Email;
      case 'sms':
        return NotificationChannel.SMS;
      case 'push':
        return NotificationChannel.Push;
      case 'webhook':
        return NotificationChannel.Webhook;
      default:
        return NotificationChannel.Email;
    }
  }

  private convertirTipoStringAEnum(tipo: string): NotificationTemplateType {
    // Por simplicidad, mapeamos todos a ThresholdAlert
    // En una implementación real, esto debería ser más específico
    return NotificationTemplateType.ThresholdAlert;
  }

  /**
   * Genera datos simulados de plantillas como fallback cuando el backend no está disponible
   * SOLO PARA CASOS DE ERROR - NO USAR EN PRODUCCIÓN NORMAL
   */
  private generarPlantillasSimuladas(): Plantilla[] {
    return [
      {
        id: 1,
        nombre: 'Alerta Crítica - Email',
        tipo: 'email',
        asunto: 'ALERTA CRÍTICA: {indicador} en {area}',
        contenido: 'Se ha detectado una alerta crítica en el indicador {indicador} del área {area}. Valor actual: {valor}, Umbral crítico: {umbral}. Fecha: {fecha}. Se requiere atención inmediata.',
        variables: ['{indicador}', '{area}', '{valor}', '{umbral}', '{fecha}']
      },
      {
        id: 2,
        nombre: 'Alerta Alta - SMS',
        tipo: 'sms',
        asunto: 'Alerta Alta',
        contenido: 'ALERTA ALTA: {indicador} en {area}. Valor: {valor}. Umbral: {umbral}. Revisar urgentemente.',
        variables: ['{indicador}', '{area}', '{valor}', '{umbral}']
      },
      {
        id: 3,
        nombre: 'Notificación General - Push',
        tipo: 'push',
        asunto: 'Nueva Alerta',
        contenido: 'Nueva alerta: {indicador} en {area} ha superado el umbral de {severidad}. Valor: {valor}.',
        variables: ['{indicador}', '{area}', '{severidad}', '{valor}']
      },
      {
        id: 4,
        nombre: 'Webhook - Sistema Externo',
        tipo: 'webhook',
        asunto: 'Alerta del Sistema',
        contenido: '{"tipo": "alerta", "indicador": "{indicador}", "area": "{area}", "valor": {valor}, "umbral": {umbral}, "severidad": "{severidad}", "fecha": "{fecha}"}',
        variables: ['{indicador}', '{area}', '{valor}', '{umbral}', '{severidad}', '{fecha}']
      }
    ];
  }
}
