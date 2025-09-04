import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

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

  umbrales: Umbral[] = [];
  plantillas: Plantilla[] = [];

  ngOnInit(): void {
    this.cargarConfiguracion();
    this.cargarUmbrales();
    this.cargarPlantillas();
  }

  cargarConfiguracion(): void {
    this.loadingService.show('Cargando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      // Aquí se cargarían los datos reales desde el backend
      this.toastService.showSuccess('Configuración cargada exitosamente');
    }, 1000);
  }

  guardarConfiguracionGeneral(): void {
    if (this.configuracionGeneralForm.invalid) return;

    this.loadingService.show('Guardando configuración general...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración general guardada exitosamente');
    }, 1500);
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
    this.loadingService.show('Cargando umbrales...');

    setTimeout(() => {
      this.loadingService.hide();
      this.umbrales = this.generarUmbralesSimulados();
      this.toastService.showSuccess('Umbrales cargados exitosamente');
    }, 1000);
  }

  agregarUmbral(): void {
    // Aquí se abriría un modal para agregar umbral
    this.toastService.showSuccess('Funcionalidad de agregar umbral');
  }

  editarUmbral(umbral: Umbral): void {
    // Aquí se abriría un modal para editar umbral
    this.toastService.showSuccess(`Editando umbral: ${umbral.indicador}`);
  }

  eliminarUmbral(umbral: Umbral): void {
    this.loadingService.show('Eliminando umbral...');

    setTimeout(() => {
      this.loadingService.hide();
      this.umbrales = this.umbrales.filter(u => u.id !== umbral.id);
      this.toastService.showSuccess('Umbral eliminado exitosamente');
    }, 1000);
  }

  importarUmbrales(): void {
    this.loadingService.show('Importando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración importada exitosamente');
    }, 2000);
  }

  exportarUmbrales(): void {
    this.loadingService.show('Exportando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración exportada exitosamente');
    }, 1500);
  }

  guardarNotificaciones(): void {
    if (this.notificacionesForm.invalid) return;

    this.loadingService.show('Guardando configuración de notificaciones...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración de notificaciones guardada exitosamente');
    }, 1500);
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

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Notificación de prueba enviada exitosamente');
    }, 2000);
  }

  cargarPlantillas(): void {
    this.loadingService.show('Cargando plantillas...');

    setTimeout(() => {
      this.loadingService.hide();
      this.plantillas = this.generarPlantillasSimuladas();
      this.toastService.showSuccess('Plantillas cargadas exitosamente');
    }, 1000);
  }

  agregarPlantilla(): void {
    // Aquí se abriría un modal para agregar plantilla
    this.toastService.showSuccess('Funcionalidad de agregar plantilla');
  }

  editarPlantilla(plantilla: Plantilla): void {
    // Aquí se abriría un modal para editar plantilla
    this.toastService.showSuccess(`Editando plantilla: ${plantilla.nombre}`);
  }

  eliminarPlantilla(plantilla: Plantilla): void {
    this.loadingService.show('Eliminando plantilla...');

    setTimeout(() => {
      this.loadingService.hide();
      this.plantillas = this.plantillas.filter(p => p.id !== plantilla.id);
      this.toastService.showSuccess('Plantilla eliminada exitosamente');
    }, 1000);
  }

  importarPlantillas(): void {
    this.loadingService.show('Importando plantillas...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Plantillas importadas exitosamente');
    }, 2000);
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
