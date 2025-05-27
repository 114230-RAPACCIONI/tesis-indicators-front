import {Component, inject} from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {filter} from 'rxjs';
import {UserProfileDto} from '../../../core/models/user.model';
import {UserService} from '../../../core/services/user.service';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {

  private readonly userService = inject(UserService)

  showHelp = false;
  currentHelpText = 'Información general de esta pantalla.';
  userProfile?: UserProfileDto;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.urlAfterRedirects;

        if (url.includes('/dashboard')) {
          this.currentHelpText = 'Este es el panel principal con accesos a las estadísticas y datos recientes.';
        } else if (url.includes('/usuarios')) {
          this.currentHelpText = 'Aquí podés gestionar los usuarios del sistema: crear, editar y desactivar.';
        } else if (url.includes('/areas')) {
          this.currentHelpText = 'Desde esta pantalla se administran las distintas áreas de la maternidad.';
        } else if (url.includes('/indicadores')) {
          this.currentHelpText = 'Visualizá los indicadores clave de desempeño y métricas sanitarias.';
        } else if (url.includes('/registros')) {
          this.currentHelpText = 'Permití registrar o consultar datos clínicos e informes.';
        } else if (url.includes('/config')) {
          this.currentHelpText = 'Configurá opciones del sistema, permisos y preferencias.';
        } else {
          this.currentHelpText = 'Información general de esta pantalla.';
        }
      });

    this.getUserProfile();
    console.log(this.userProfile)
  }

  getUserProfile(): void {
    this.userService.getMyProfile().subscribe({
      next: (response) => {
        if (response.success) {
          this.userProfile = response.data;
          console.log('Perfil cargado:', this.userProfile);
        } else {
          console.error('Error al obtener el perfil:', response.message);
        }
      },
      error: (error) => {
        console.error('Error en la llamada al perfil:', error);
      }
    });
  }

  toggleHelp() {
    this.showHelp = !this.showHelp;
  }
}
