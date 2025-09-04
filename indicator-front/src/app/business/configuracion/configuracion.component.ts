import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './configuracion.component.html',
  styleUrls: ['./configuracion.component.css']
})
export class ConfiguracionComponent {
  private toastService = inject(ToastService);
  private loadingService = inject(LoadingService);

  crearBackup(): void {
    this.loadingService.show('Creando backup del sistema...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Backup creado exitosamente');
    }, 3000);
  }

  verLogs(): void {
    // Navegar a la página de logs
    this.toastService.showSuccess('Redirigiendo a logs del sistema...');
  }

  reiniciarServicios(): void {
    this.loadingService.show('Reiniciando servicios del sistema...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Servicios reiniciados exitosamente');
    }, 2000);
  }

  limpiarCache(): void {
    this.loadingService.show('Limpiando caché del sistema...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Caché limpiado exitosamente');
    }, 1500);
  }

  exportarConfiguracion(): void {
    this.loadingService.show('Exportando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración exportada exitosamente');
    }, 2000);
  }

  importarConfiguracion(): void {
    this.loadingService.show('Importando configuración...');

    setTimeout(() => {
      this.loadingService.hide();
      this.toastService.showSuccess('Configuración importada exitosamente');
    }, 2500);
  }
}
