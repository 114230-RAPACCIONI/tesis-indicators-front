import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AlertConfigurationService, AlertConfigurationDto, CreateAlertConfigurationDto, UpdateAlertConfigurationDto, AlertType, AlertSeverity } from '../../../core/services/alert-configuration.service';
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

  ngOnInit(): void {
    this.cargarConfiguracion();
    this.cargarDatosDinamicos();
    this.cargarUmbrales();
    this.cargarPlantillas();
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
        // Usar datos simulados como fallback
        this.umbrales = this.generarUmbralesSimulados();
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
    
    // TODO: Implementar endpoint en el backend para guardar configuración general
    // Por ahora simulamos el guardado
    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración general guardada exitosamente');
      
      // Aquí se actualizarían las configuraciones en el backend
      console.log('Configuración a guardar:', this.configuracionGeneralForm.value);
      
      // Ejemplo de cómo sería la llamada real:
      // this.alertConfigService.saveGeneralConfiguration(this.configuracionGeneralForm.value).subscribe({
      //   next: (response) => {
      //     this.loadingService.hide();
      //     if (response.success) {
      //       this.toastService.showSuccess('Configuración general guardada exitosamente');
      //     } else {
      //       this.toastService.showError(response.message || 'Error al guardar la configuración');
      //     }
      //   },
      //   error: (error) => {
      //     this.loadingService.hide();
      //     this.toastService.showError('Error al guardar la configuración');
      //   }
      // });
    }, 1000);
  }

  restaurarConfiguracionGeneral(): void {
    this.configuracionGeneralForm.patchValue({
      activarAlertas: true,
      frecuenciaVerificacion: 15,
      retencionAlertas: 90,
      autoEscalacion: true,
      tiempoEscalacion: 24,
      modoPrueba: false
    });
    this.toastService.showSuccess('Valores restaurados');
  }

  cargarUmbrales(): void {
    // Los umbrales se cargan desde cargarConfiguraciones() que obtiene datos reales del backend
    // Solo usamos datos simulados si no hay datos reales disponibles
    if (this.umbrales.length === 0 && this.configuraciones.length === 0) {
      console.warn('No hay configuraciones disponibles, usando datos de ejemplo');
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
      plantillas: this.plantillas,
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
    
    // Aquí se implementaría la llamada real al backend
    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración de notificaciones guardada exitosamente');
      
      console.log('Configuración de notificaciones:', this.notificacionesForm.value);
    }, 1000);
  }

  restaurarNotificaciones(): void {
    this.notificacionesForm.patchValue({
      notificacionesEmail: true,
      notificacionesSMS: false,
      notificacionesPush: true,
      notificacionesWebhook: false,
      emailDestinatarios: 'admin@hospital.com, director@hospital.com',
      telefonosSMS: '',
      urlWebhook: '',
      horarioNotificaciones: '24h'
    });
    this.toastService.showSuccess('Valores de notificaciones restaurados');
  }

  probarNotificaciones(): void {
    this.loadingService.show('Enviando notificación de prueba...');
    
    // Simular envío de notificación de prueba
    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Notificación de prueba enviada exitosamente');
      
      // Aquí se enviaría realmente la notificación de prueba
      console.log('Enviando notificación de prueba con configuración:', this.notificacionesForm.value);
    }, 2000);
  }

  cargarPlantillas(): void {
    // TODO: Implementar endpoint en el backend para cargar plantillas
    // Por ahora usamos datos simulados
    this.plantillas = this.generarPlantillasSimuladas();
    this.toastService.showSuccess('Plantillas cargadas (datos de ejemplo)');
    
    // Ejemplo de cómo sería la llamada real:
    // this.alertConfigService.getTemplates().subscribe({
    //   next: (response) => {
    //     if (response.success && response.data) {
    //       this.plantillas = response.data;
    //     }
    //   },
    //   error: (error) => {
    //     console.error('Error cargando plantillas:', error);
    //     this.toastService.showError('Error al cargar las plantillas');
    //   }
    // });
  }

  agregarPlantilla(): void {
    // TODO: Implementar modal para agregar plantilla
    this.toastService.showSuccess('Funcionalidad de agregar plantilla - Pendiente de implementar');
  }

  editarPlantilla(plantilla: Plantilla): void {
    // TODO: Implementar modal para editar plantilla
    this.toastService.showSuccess(`Editando plantilla: ${plantilla.nombre} - Pendiente de implementar`);
  }

  eliminarPlantilla(plantilla: Plantilla): void {
    // TODO: Implementar eliminación real de plantilla
    this.plantillas = this.plantillas.filter(p => p.id !== plantilla.id);
    this.toastService.showSuccess('Plantilla eliminada (solo localmente) - Pendiente de implementar');
  }

  importarPlantillas(): void {
    // TODO: Implementar importación de plantillas
    this.toastService.showSuccess('Funcionalidad de importar plantillas - Pendiente de implementar');
  }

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
