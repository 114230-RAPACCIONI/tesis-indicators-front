import { Component } from '@angular/core';
import {NavigationEnd, Router} from '@angular/router';
import {filter} from 'rxjs';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-header',
  imports: [
    NgIf
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  showHelp = false;
  currentHelpText = 'Información general de esta pantalla.';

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
  }

  toggleHelp() {
    this.showHelp = !this.showHelp;
  }
}
