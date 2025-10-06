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
    

    
    this.toastService.showSuccess('Backup creado exitosamente');
  }

  verLogs(): void {
    // Navegar a la página de logs
    this.toastService.showSuccess('Redirigiendo a logs del sistema...');
  }

  reiniciarServicios(): void {
    

    
    this.toastService.showSuccess('Servicios reiniciados exitosamente');
  }

  limpiarCache(): void {
    

    
    this.toastService.showSuccess('Caché limpiado exitosamente');
  }

  exportarConfiguracion(): void {
    

    
    this.toastService.showSuccess('Configuración exportada exitosamente');
  }

  importarConfiguracion(): void {
    

    
    this.toastService.showSuccess('Configuración importada exitosamente');
  }
}
