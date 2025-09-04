import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

interface Backup {
  id: string;
  nombre: string;
  descripcion?: string;
  tipo: string;
  fecha: Date;
  tamanio: string;
  estado: string;
}

@Component({
  selector: 'app-backup-restauracion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './backup-restauracion.component.html',
  styleUrls: ['./backup-restauracion.component.css']
})
export class BackupRestauracionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  // Formularios
  backupForm!: FormGroup;
  restauracionForm!: FormGroup;
  configuracionForm!: FormGroup;

  // Estados de carga
  creandoBackup = false;
  restaurando = false;
  guardandoConfig = false;

  // Filtros y paginación
  filtroTipo = '';
  filtroEstado = '';
  filtroFecha = '';
  paginaActual = 1;
  totalPaginas = 1;
  elementosPorPagina = 10;

  // Datos simulados
  backups: Backup[] = [];
  backupsFiltrados: Backup[] = [];
  backupsDisponibles: Backup[] = [];

  ngOnInit(): void {
    this.inicializarFormularios();
    this.cargarBackups();
    this.cargarConfiguracion();
  }

  private inicializarFormularios(): void {
    // Formulario de backup manual
    this.backupForm = this.fb.group({
      nombreBackup: ['', [Validators.required, Validators.minLength(3)]],
      descripcionBackup: [''],
      tipoBackup: ['', Validators.required],
      compresionBackup: ['media'],
      incluirLogs: [true],
      verificarIntegridad: [true],
      notificarEmail: [true]
    });

    // Formulario de restauración
    this.restauracionForm = this.fb.group({
      backupSeleccionado: ['', Validators.required],
      tipoRestauracion: ['', Validators.required],
      crearBackupAntes: [true],
      verificarDespues: [true],
      notificarRestauracion: [true]
    });

    // Formulario de configuración
    this.configuracionForm = this.fb.group({
      frecuenciaBackup: ['diario'],
      horaBackup: ['02:00'],
      retenerBackups: [30, [Validators.min(1), Validators.max(365)]],
      tamañoMaximo: [100, [Validators.min(1), Validators.max(1000)]],
      backupAutomaticoHabilitado: [true],
      limpiezaAutomatica: [true],
      notificacionesError: [true]
    });
  }

  private cargarBackups(): void {
    // Simular carga de backups desde el backend
    this.backups = [
      {
        id: '1',
        nombre: 'Backup_Completo_15_01_2024',
        descripcion: 'Backup completo del sistema',
        tipo: 'completo',
        fecha: new Date('2024-01-15T08:00:00'),
        tamanio: '2.5 GB',
        estado: 'completado'
      },
      {
        id: '2',
        nombre: 'Backup_Incremental_14_01_2024',
        descripcion: 'Backup incremental diario',
        tipo: 'incremental',
        fecha: new Date('2024-01-14T08:00:00'),
        tamanio: '500 MB',
        estado: 'completado'
      },
      {
        id: '3',
        nombre: 'Backup_Configuracion_13_01_2024',
        descripcion: 'Solo configuración del sistema',
        tipo: 'configuracion',
        fecha: new Date('2024-01-13T08:00:00'),
        tamanio: '50 MB',
        estado: 'verificado'
      },
      {
        id: '4',
        nombre: 'Backup_Manual_12_01_2024',
        descripcion: 'Backup manual antes de actualización',
        tipo: 'manual',
        fecha: new Date('2024-01-12T15:30:00'),
        tamanio: '2.8 GB',
        estado: 'completado'
      },
      {
        id: '5',
        nombre: 'Backup_Automatico_11_01_2024',
        descripcion: 'Backup automático nocturno',
        tipo: 'automatico',
        fecha: new Date('2024-01-11T02:00:00'),
        tamanio: '2.3 GB',
        estado: 'fallido'
      }
    ];

    this.backupsDisponibles = this.backups.filter(b => b.estado === 'completado' || b.estado === 'verificado');
    this.aplicarFiltros();
  }

  private cargarConfiguracion(): void {
    // Simular carga de configuración desde el backend
    this.configuracionForm.patchValue({
      frecuenciaBackup: 'diario',
      horaBackup: '02:00',
      retenerBackups: 30,
      tamañoMaximo: 100,
      backupAutomaticoHabilitado: true,
      limpiezaAutomatica: true,
      notificacionesError: true
    });
  }

  crearBackup(): void {
    if (this.backupForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.creandoBackup = true;
    this.loadingService.show('Creando backup del sistema...');

    const backupData = this.backupForm.value;

    setTimeout(() => {
      // Simular creación de backup
      const nuevoBackup: Backup = {
        id: Date.now().toString(),
        nombre: backupData.nombreBackup,
        descripcion: backupData.descripcionBackup,
        tipo: backupData.tipoBackup,
        fecha: new Date(),
        tamanio: '2.5 GB',
        estado: 'completado'
      };

      this.backups.unshift(nuevoBackup);
      this.backupsDisponibles = this.backups.filter(b => b.estado === 'completado' || b.estado === 'verificado');
      this.aplicarFiltros();

      this.loadingService.hide();
      this.creandoBackup = false;
      this.toastService.showSuccess('Backup creado exitosamente');
      this.limpiarFormulario();
    }, 3000);
  }

  iniciarRestauracion(): void {
    if (this.restauracionForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.restaurando = true;
    this.loadingService.show('Iniciando restauración del sistema...');

    setTimeout(() => {
      this.loadingService.hide();
      this.restaurando = false;
      this.toastService.showSuccess('Restauración completada exitosamente');
      this.limpiarRestauracion();
    }, 5000);
  }

  guardarConfiguracion(): void {
    if (this.configuracionForm.invalid) {
      this.toastService.showError('Por favor, complete todos los campos requeridos');
      return;
    }

    this.guardandoConfig = true;
    this.loadingService.show('Guardando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      this.guardandoConfig = false;
      this.toastService.showSuccess('Configuración guardada exitosamente');
    }, 2000);
  }

  descargarBackup(backup: Backup): void {
    this.loadingService.show(`Descargando ${backup.nombre}...`);

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess(`Backup ${backup.nombre} descargado exitosamente`);
    }, 2000);
  }

  restaurarBackup(backup: Backup): void {
    this.restauracionForm.patchValue({
      backupSeleccionado: backup.id,
      tipoRestauracion: 'completa'
    });

    this.toastService.showSuccess(`Backup ${backup.nombre} seleccionado para restauración`);
  }

  verificarBackup(backup: Backup): void {
    this.loadingService.show(`Verificando ${backup.nombre}...`);

    setTimeout(() => {
      backup.estado = 'verificado';
      this.loadingService.hide();
      this.toastService.showSuccess(`Backup ${backup.nombre} verificado exitosamente`);
    }, 2000);
  }

  eliminarBackup(backup: Backup): void {
    if (confirm(`¿Está seguro de que desea eliminar el backup "${backup.nombre}"?`)) {
      this.loadingService.show(`Eliminando ${backup.nombre}...`);

      setTimeout(() => {
        this.backups = this.backups.filter(b => b.id !== backup.id);
        this.backupsDisponibles = this.backups.filter(b => b.estado === 'completado' || b.estado === 'verificado');
        this.aplicarFiltros();

        this.loadingService.hide();
        this.toastService.showSuccess(`Backup ${backup.nombre} eliminado exitosamente`);
      }, 1500);
    }
  }

  aplicarFiltros(): void {
    let filtrados = [...this.backups];

    if (this.filtroTipo) {
      filtrados = filtrados.filter(b => b.tipo === this.filtroTipo);
    }

    if (this.filtroEstado) {
      filtrados = filtrados.filter(b => b.estado === this.filtroEstado);
    }

    if (this.filtroFecha) {
      const fechaFiltro = new Date(this.filtroFecha);
      filtrados = filtrados.filter(b =>
        b.fecha.toDateString() === fechaFiltro.toDateString()
      );
    }

    this.backupsFiltrados = filtrados;
    this.calcularPaginacion();
  }

  private calcularPaginacion(): void {
    this.totalPaginas = Math.ceil(this.backupsFiltrados.length / this.elementosPorPagina);
    this.paginaActual = Math.min(this.paginaActual, this.totalPaginas);

    const inicio = (this.paginaActual - 1) * this.elementosPorPagina;
    const fin = inicio + this.elementosPorPagina;
    this.backupsFiltrados = this.backupsFiltrados.slice(inicio, fin);
  }

  cambiarPagina(pagina: number): void {
    this.paginaActual = pagina;
    this.aplicarFiltros();
  }

  limpiarFormulario(): void {
    this.backupForm.reset({
      compresionBackup: 'media',
      incluirLogs: true,
      verificarIntegridad: true,
      notificarEmail: true
    });
  }

  limpiarRestauracion(): void {
    this.restauracionForm.reset({
      crearBackupAntes: true,
      verificarDespues: true,
      notificarRestauracion: true
    });
  }

  restaurarConfiguracion(): void {
    this.cargarConfiguracion();
    this.toastService.showSuccess('Configuración restaurada a valores por defecto');
  }

  getBadgeClass(tipo: string): string {
    const clases = {
      'completo': 'badge-primary',
      'incremental': 'badge-info',
      'diferencial': 'badge-warning',
      'configuracion': 'badge-secondary',
      'manual': 'badge-success',
      'automatico': 'badge-dark'
    };
    return clases[tipo as keyof typeof clases] || 'badge-secondary';
  }

  getEstadoClass(estado: string): string {
    const clases = {
      'completado': 'estado-completado',
      'en_proceso': 'estado-proceso',
      'fallido': 'estado-fallido',
      'verificado': 'estado-verificado'
    };
    return clases[estado as keyof typeof clases] || 'estado-default';
  }

  getEstadoIcon(estado: string): string {
    const iconos = {
      'completado': 'bi-check-circle-fill',
      'en_proceso': 'bi-clock-fill',
      'fallido': 'bi-x-circle-fill',
      'verificado': 'bi-shield-check-fill'
    };
    return iconos[estado as keyof typeof iconos] || 'bi-question-circle-fill';
  }
}
