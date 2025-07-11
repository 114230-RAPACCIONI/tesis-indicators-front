import {Component, inject, OnInit} from '@angular/core';
import {NavigationEnd, Router, RouterLink} from '@angular/router';
import {filter} from 'rxjs';
import {UserDto, UserDtoHelper} from '../../../core/models/user.model';
import {UserService} from '../../../core/services/user.service';
import {NgClass, NgStyle} from '@angular/common';

interface HelpContent {
  icon: string;
  color: string;
  title: string;
  html: string;
}

@Component({
  selector: 'app-header',
  imports: [
    RouterLink,
    NgClass,
    NgStyle,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent implements OnInit {

  private readonly userService = inject(UserService)

  showHelp = false;
  helpContent: HelpContent = { icon: '', color: '', title: '', html: '' };
  userProfile?: UserDto;
  userId: number = 0;
  notificationsCount = 0;
  currentSection = '';

  // Mapa centralizado de ayuda por ruta y subruta
  private helpMap: { [key: string]: HelpContent } = {
    // USUARIOS
    '/usuarios/list': {
      icon: 'bi-people-fill',
      color: '#0d6efd',
      title: 'Listado de Usuarios',
      html: `
        <p class="mb-3">Visualiza, busca, filtra y exporta todos los usuarios del sistema. Desde aquí puedes:</p>
        <ul class="mb-3">
          <li><b>Ver usuarios</b> y sus roles/áreas</li>
          <li><b>Crear</b> nuevos usuarios</li>
          <li><b>Editar</b> o <b>desactivar</b> usuarios existentes</li>
          <li><b>Exportar</b> la lista a PDF/Excel</li>
        </ul>
        <div class="alert alert-primary p-2"><i class="bi bi-info-circle me-2"></i> Usa la barra de búsqueda para encontrar usuarios rápidamente.</div>
      `
    },
    '/usuarios/nuevo': {
      icon: 'bi-person-plus-fill',
      color: '#198754',
      title: 'Nuevo Usuario',
      html: `
        <p class="mb-3">Completa el formulario para registrar un nuevo usuario. Recuerda:</p>
        <ul class="mb-3">
          <li>Todos los campos son obligatorios</li>
          <li>El email debe ser único</li>
          <li>Asigna el <b>rol</b> y el <b>área</b> correspondiente</li>
        </ul>
        <div class="alert alert-success p-2"><i class="bi bi-check-circle me-2"></i> Al guardar, el usuario recibirá un email para activar su cuenta.</div>
      `
    },
    '/usuarios/editar': {
      icon: 'bi-pencil-square',
      color: '#ffc107',
      title: 'Editar Usuario',
      html: `
        <p class="mb-3">Modifica los datos del usuario seleccionado. Puedes:</p>
        <ul class="mb-3">
          <li>Actualizar nombre, email, rol y área</li>
          <li>Activar o desactivar el usuario</li>
          <li>Reasignar áreas</li>
        </ul>
        <div class="alert alert-warning p-2"><i class="bi bi-exclamation-triangle me-2"></i> Los cambios se guardan al confirmar.</div>
      `
    },
    '/usuarios/ver': {
      icon: 'bi-person-lines-fill',
      color: '#6610f2',
      title: 'Detalle de Usuario',
      html: `
        <p class="mb-3">Consulta toda la información del usuario, incluyendo:</p>
        <ul class="mb-3">
          <li>Datos personales</li>
          <li>Rol y áreas asignadas</li>
          <li>Historial de actividad</li>
        </ul>
        <div class="alert alert-info p-2"><i class="bi bi-info-circle me-2"></i> Solo los administradores pueden editar o desactivar usuarios.</div>
      `
    },
    '/usuarios/asignar-areas': {
      icon: 'bi-diagram-3-fill',
      color: '#fd7e14',
      title: 'Asignar Áreas a Usuario',
      html: `
        <p class="mb-3">Selecciona las áreas a las que el usuario tendrá acceso. Recuerda:</p>
        <ul class="mb-3">
          <li>Puedes asignar varias áreas</li>
          <li>El usuario solo verá información de sus áreas</li>
        </ul>
        <div class="alert alert-warning p-2"><i class="bi bi-exclamation-triangle me-2"></i> Los cambios afectan los permisos de acceso del usuario.</div>
      `
    },
    // ÁREAS
    '/areas/list': {
      icon: 'bi-building',
      color: '#0d6efd',
      title: 'Listado de Áreas',
      html: `
        <p class="mb-3">Visualiza, crea, edita y elimina áreas de la institución.</p>
        <ul class="mb-3">
          <li>Ver todas las áreas existentes</li>
          <li>Crear nuevas áreas</li>
          <li>Editar o eliminar áreas</li>
        </ul>
        <div class="alert alert-primary p-2"><i class="bi bi-info-circle me-2"></i> Las áreas organizan los indicadores y usuarios.</div>
      `
    },
    '/areas/nuevo': {
      icon: 'bi-plus-square-fill',
      color: '#198754',
      title: 'Nueva Área',
      html: `
        <p class="mb-3">Completa el formulario para agregar una nueva área.</p>
        <ul class="mb-3">
          <li>El nombre debe ser único</li>
          <li>Agrega una descripción clara</li>
        </ul>
        <div class="alert alert-success p-2"><i class="bi bi-check-circle me-2"></i> Las áreas permiten organizar mejor los indicadores y usuarios.</div>
      `
    },
    '/areas/editar': {
      icon: 'bi-pencil-square',
      color: '#ffc107',
      title: 'Editar Área',
      html: `
        <p class="mb-3">Modifica los datos de la área seleccionada.</p>
        <ul class="mb-3">
          <li>Puedes cambiar nombre y descripción</li>
        </ul>
        <div class="alert alert-warning p-2"><i class="bi bi-exclamation-triangle me-2"></i> Los cambios se guardan al confirmar.</div>
      `
    },
    '/areas/ver': {
      icon: 'bi-building',
      color: '#6610f2',
      title: 'Detalle de Área',
      html: `
        <p class="mb-3">Consulta toda la información de la área, incluyendo:</p>
        <ul class="mb-3">
          <li>Nombre y descripción</li>
          <li>Usuarios asignados</li>
          <li>Indicadores asociados</li>
        </ul>
      `
    },
    // INDICADORES
    '/indicadores/list': {
      icon: 'bi-graph-up-arrow',
      color: '#0d6efd',
      title: 'Listado de Indicadores',
      html: `
        <p class="mb-3">Visualiza, crea, edita y elimina indicadores clave de desempeño.</p>
        <ul class="mb-3">
          <li>Ver todos los indicadores</li>
          <li>Crear nuevos indicadores</li>
          <li>Editar o eliminar indicadores</li>
        </ul>
        <div class="alert alert-primary p-2"><i class="bi bi-info-circle me-2"></i> Los indicadores permiten medir el desempeño de las áreas.</div>
      `
    },
    '/indicadores/nuevo': {
      icon: 'bi-plus-square-fill',
      color: '#198754',
      title: 'Nuevo Indicador',
      html: `
        <p class="mb-3">Completa el formulario para agregar un nuevo indicador.</p>
        <ul class="mb-3">
          <li>El nombre debe ser único</li>
          <li>Asocia el indicador a un área</li>
          <li>Define la meta y la unidad de medida</li>
        </ul>
        <div class="alert alert-success p-2"><i class="bi bi-check-circle me-2"></i> Los indicadores ayudan a monitorear el progreso institucional.</div>
      `
    },
    '/indicadores/editar': {
      icon: 'bi-pencil-square',
      color: '#ffc107',
      title: 'Editar Indicador',
      html: `
        <p class="mb-3">Modifica los datos del indicador seleccionado.</p>
        <ul class="mb-3">
          <li>Puedes cambiar nombre, meta, unidad y área</li>
        </ul>
        <div class="alert alert-warning p-2"><i class="bi bi-exclamation-triangle me-2"></i> Los cambios se guardan al confirmar.</div>
      `
    },
    '/indicadores/ver': {
      icon: 'bi-graph-up-arrow',
      color: '#6610f2',
      title: 'Detalle de Indicador',
      html: `
        <p class="mb-3">Consulta toda la información del indicador, incluyendo:</p>
        <ul class="mb-3">
          <li>Nombre, meta y unidad</li>
          <li>Área asociada</li>
          <li>Historial de registros</li>
        </ul>
      `
    },
    // REGISTROS
    '/registros/list': {
      icon: 'bi-journal-text',
      color: '#0d6efd',
      title: 'Listado de Registros',
      html: `
        <p class="mb-3">Visualiza, crea, edita y elimina registros de indicadores.</p>
        <ul class="mb-3">
          <li>Ver todos los registros</li>
          <li>Crear nuevos registros</li>
          <li>Editar o eliminar registros</li>
        </ul>
        <div class="alert alert-primary p-2"><i class="bi bi-info-circle me-2"></i> Los registros documentan la evolución de los indicadores.</div>
      `
    },
    '/registros/nuevo': {
      icon: 'bi-plus-square-fill',
      color: '#198754',
      title: 'Nuevo Registro',
      html: `
        <p class="mb-3">Completa el formulario para agregar un nuevo registro de indicador.</p>
        <ul class="mb-3">
          <li>Selecciona el indicador y el área</li>
          <li>Ingresa el valor y la fecha</li>
          <li>Agrega notas si es necesario</li>
        </ul>
        <div class="alert alert-success p-2"><i class="bi bi-check-circle me-2"></i> Los registros permiten hacer seguimiento histórico.</div>
      `
    },
    '/registros/editar': {
      icon: 'bi-pencil-square',
      color: '#ffc107',
      title: 'Editar Registro',
      html: `
        <p class="mb-3">Modifica los datos del registro seleccionado.</p>
        <ul class="mb-3">
          <li>Puedes cambiar valor, fecha y notas</li>
        </ul>
        <div class="alert alert-warning p-2"><i class="bi bi-exclamation-triangle me-2"></i> Los cambios se guardan al confirmar.</div>
      `
    },
    '/registros/ver': {
      icon: 'bi-journal-text',
      color: '#6610f2',
      title: 'Detalle de Registro',
      html: `
        <p class="mb-3">Consulta toda la información del registro, incluyendo:</p>
        <ul class="mb-3">
          <li>Indicador, valor y fecha</li>
          <li>Área y usuario responsable</li>
          <li>Notas asociadas</li>
        </ul>
      `
    },
    // PERFIL
    '/profile': {
      icon: 'bi-person-circle',
      color: '#0d6efd',
      title: 'Mi Perfil',
      html: `
        <p class="mb-3">Consulta y edita tu información personal, cambia tu contraseña y revisa tus áreas y permisos.</p>
        <ul class="mb-3">
          <li>Actualizar datos personales</li>
          <li>Cambiar contraseña</li>
          <li>Ver áreas asignadas</li>
        </ul>
      `
    },
    // DASHBOARD
    '/dashboard': {
      icon: 'bi-house-door-fill',
      color: '#0d6efd',
      title: 'Dashboard',
      html: `
        <p class="mb-3">Panel principal con estadísticas, accesos rápidos y alertas importantes.</p>
        <ul class="mb-3">
          <li>Resumen de indicadores</li>
          <li>Actividad reciente</li>
          <li>Alertas y notificaciones</li>
        </ul>
      `
    },
    // DEFAULT
    'default': {
      icon: 'bi-info-circle-fill',
      color: '#0d6efd',
      title: 'Ayuda del Sistema',
      html: `
        <p class="mb-3">Bienvenido al sistema de indicadores. Usa el menú lateral para navegar y el botón de ayuda para información contextual.</p>
      `
    }
  };

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url = event.urlAfterRedirects;
        this.currentSection = this.getSectionTitleFromUrl(url);
        this.updateHelpContent(url);
      });
  }

  ngOnInit() {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      this.userProfile = JSON.parse(userJson);
    }
    this.notificationsCount = Math.floor(Math.random() * 4);
  }

  toggleHelp() {
    this.showHelp = !this.showHelp;
  }

  getSectionTitle(): string {
    return this.currentSection || 'Inicio';
  }

  getSectionTitleFromUrl(url: string): string {
    if (url.includes('/dashboard')) return 'Dashboard';
    if (url.includes('/usuarios')) return 'Usuarios';
    if (url.includes('/areas')) return 'Áreas';
    if (url.includes('/indicadores')) return 'Indicadores';
    if (url.includes('/registros')) return 'Registros';
    if (url.includes('/profile')) return 'Mi Perfil';
    if (url.includes('/config')) return 'Configuración';
    return 'Inicio';
  }

  // Detecta la subpantalla exacta según la URL
  private getHelpKey(url: string): string {
    if (url.startsWith('/dashboard')) return '/dashboard';
    if (url.startsWith('/profile')) return '/profile';
    // Usuarios
    if (url.startsWith('/usuarios/nuevo')) return '/usuarios/nuevo';
    if (url.startsWith('/usuarios/editar')) return '/usuarios/editar';
    if (url.startsWith('/usuarios/ver')) return '/usuarios/ver';
    if (url.startsWith('/usuarios/asignar-areas')) return '/usuarios/asignar-areas';
    if (url.startsWith('/usuarios')) return '/usuarios/list';
    // Áreas
    if (url.startsWith('/areas/nuevo')) return '/areas/nuevo';
    if (url.startsWith('/areas/editar')) return '/areas/editar';
    if (url.startsWith('/areas/ver')) return '/areas/ver';
    if (url.startsWith('/areas')) return '/areas/list';
    // Indicadores
    if (url.startsWith('/indicadores/nuevo')) return '/indicadores/nuevo';
    if (url.startsWith('/indicadores/editar')) return '/indicadores/editar';
    if (url.startsWith('/indicadores/ver')) return '/indicadores/ver';
    if (url.startsWith('/indicadores')) return '/indicadores/list';
    // Registros
    if (url.startsWith('/registros/nuevo')) return '/registros/nuevo';
    if (url.startsWith('/registros/editar')) return '/registros/editar';
    if (url.startsWith('/registros/ver')) return '/registros/ver';
    if (url.startsWith('/registros')) return '/registros/list';
    return 'default';
  }

  updateHelpContent(url: string) {
    const key = this.getHelpKey(url);
    this.helpContent = this.helpMap[key] || this.helpMap['default'];
  }

  logout() {
    localStorage.clear();
    window.location.href = '/auth/login';
  }

  protected readonly UserDtoHelper = UserDtoHelper;
}
