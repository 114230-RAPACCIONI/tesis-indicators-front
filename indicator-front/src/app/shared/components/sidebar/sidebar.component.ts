import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {Router, RouterLink, RouterLinkActive} from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AreaService } from '../../../core/services/area.service';
import { AreaDto } from '../../../core/models/area.model';
import {NgSelectComponent} from '@ng-select/ng-select';
import {FormsModule} from '@angular/forms';

interface MenuItem {
  id: string;
  label: string;
  route: string;
  icon: string;
  visible: boolean;
  hasSubmenu: boolean;
  expanded: boolean;
  submenu?: SubMenuItem[];
  isSectionTitle?: boolean;
}

interface SubMenuItem {
  id: string;
  label: string;
  route: string;
  icon: string;
  visible: boolean;
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  imports: [
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  menuItems: MenuItem[] = [];
  areas: AreaDto[] = [];
  selectedAreaId: number | null = null;
  isSidebarOpen = true; // Estado del sidebar

  // Evento para comunicar con el layout
  @Output() sidebarToggle = new EventEmitter<void>();

  constructor(
    private router: Router,
    private authService: AuthService,
    private areaService: AreaService
  ) {}

  ngOnInit(): void {
    this.loadAreas();
    this.generateMenuItems();
  }

  private loadAreas(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response) => {
        this.areas = response.data;
        if (this.areas.length > 0) {
          this.selectedAreaId = this.areas[0].id;
        }
      },
      error: (error: any) => {
        console.error('Error loading areas:', error);
      }
    });
  }

  private generateMenuItems(): void {
    const user = this.getCurrentUser();
    const isAdmin = user?.role?.name === 'Administrador';

    console.log('Usuario actual:', user);
    console.log('Es admin?', isAdmin);
    console.log('Rol del usuario:', user?.role?.name);

    this.menuItems = [
      // SECCIÓN PRINCIPAL
      {
        id: 'dashboard',
        label: 'Panel Principal',
        route: '/dashboard',
        icon: 'bi-house-door-fill',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'asistente',
        label: 'Asistente IA',
        route: '/asistente',
        icon: 'bi-robot',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      
      // SECCIÓN INDICADORES
      {
        id: 'section-indicadores',
        label: 'INDICADORES',
        route: '',
        icon: '',
        visible: true,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'indicadores',
        label: 'Gestión de Indicadores',
        route: '/indicadores',
        icon: 'bi-graph-up-arrow',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'indicadores-list',
            label: 'Ver Todos los Indicadores',
            route: '/indicadores',
            icon: 'bi-list-ul',
            visible: true
          },
          {
            id: 'indicadores-nuevo',
            label: 'Crear Indicador',
            route: '/indicadores/nuevo',
            icon: 'bi-plus-circle',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'registro-indicador',
        label: 'Registro de Datos',
        route: '/registro-indicador',
        icon: 'bi-journal-text',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'registro-indicador-list',
            label: 'Historial de Registros',
            route: '/registro-indicador',
            icon: 'bi-list-ul',
            visible: true
          },
          {
            id: 'registro-indicador-nuevo',
            label: 'Ingresar Datos',
            route: '/registro-indicador/nuevo',
            icon: 'bi-plus-circle',
            visible: true
          }
        ]
      },
      
      // SECCIÓN ANÁLISIS
      {
        id: 'section-analisis',
        label: 'ANÁLISIS Y REPORTES',
        route: '',
        icon: '',
        visible: true,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'analisis',
        label: 'Análisis Avanzado',
        route: '/analisis',
        icon: 'bi-bar-chart-fill',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'kpis-maternidad',
            label: 'KPIs de Maternidad',
            route: '/analisis/kpis-maternidad',
            icon: 'bi-heart-pulse',
            visible: true
          },
          {
            id: 'estadisticas-avanzadas',
            label: 'Estadísticas Avanzadas',
            route: '/analisis/estadisticas',
            icon: 'bi-graph-up',
            visible: true
          },
          {
            id: 'tendencias-temporales',
            label: 'Tendencias Temporales',
            route: '/analisis/tendencias',
            icon: 'bi-calendar-trend',
            visible: true
          },
          {
            id: 'comparativas-area',
            label: 'Comparativas por Área',
            route: '/analisis/comparativas',
            icon: 'bi-building',
            visible: true
          }
        ]
      },
      
      // SECCIÓN ALERTAS
      {
        id: 'section-alertas',
        label: 'SISTEMA DE ALERTAS',
        route: '',
        icon: '',
        visible: true,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'alertas',
        label: 'Gestión de Alertas',
        route: '/alertas',
        icon: 'bi-exclamation-triangle-fill',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'alertas-activas',
            label: 'Alertas Activas',
            route: '/alertas/activas',
            icon: 'bi-bell-fill',
            visible: true
          },
          {
            id: 'historial-alertas',
            label: 'Historial de Alertas',
            route: '/alertas/historial',
            icon: 'bi-clock-history',
            visible: true
          },
          {
            id: 'configuracion-alertas',
            label: 'Configuración de Alertas',
            route: '/alertas/configuracion',
            icon: 'bi-gear-fill',
            visible: isAdmin
          }
        ]
      },
      
      // SECCIÓN ADMINISTRACIÓN
      {
        id: 'section-administracion',
        label: 'ADMINISTRACIÓN',
        route: '',
        icon: '',
        visible: isAdmin,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'areas',
        label: 'Gestión de Áreas',
        route: '/areas',
        icon: 'bi-building',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'areas-list',
            label: 'Ver Todas las Áreas',
            route: '/areas',
            icon: 'bi-list-ul',
            visible: isAdmin
          },
          {
            id: 'areas-nuevo',
            label: 'Crear Área',
            route: '/areas/nuevo',
            icon: 'bi-plus-circle',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'usuarios',
        label: 'Gestión de Usuarios',
        route: '/usuarios',
        icon: 'bi-people-fill',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'usuarios-lista',
            label: 'Ver Todos los Usuarios',
            route: '/usuarios',
            icon: 'bi-list-ul',
            visible: isAdmin
          },
          {
            id: 'usuarios-buscar',
            label: 'Buscar Usuario',
            route: '/usuarios/buscar',
            icon: 'bi-search',
            visible: isAdmin
          },
          {
            id: 'usuarios-crear',
            label: 'Registrar Nuevo Usuario',
            route: '/registros/nuevo',
            icon: 'bi-person-plus-fill',
            visible: isAdmin
          },
          {
            id: 'usuarios-asignar-areas',
            label: 'Gestionar Asignaciones',
            route: '/usuarios/seleccionar-para-asignar',
            icon: 'bi-diagram-3-fill',
            visible: isAdmin
          },
          {
            id: 'usuarios-activaciones',
            label: 'Solicitudes de Activación',
            route: '/registros',
            icon: 'bi-person-check-fill',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'roles',
        label: 'Gestión de Roles',
        route: '/roles',
        icon: 'bi-shield-check',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'roles-list',
            label: 'Ver Todos los Roles',
            route: '/roles',
            icon: 'bi-list-ul',
            visible: isAdmin
          },
          {
            id: 'roles-nuevo',
            label: 'Crear Rol',
            route: '/roles/nuevo',
            icon: 'bi-plus-circle',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'reportes',
        label: 'Reportes del Sistema',
        route: '/reportes',
        icon: 'bi-file-earmark-text',
        visible: isAdmin,
        hasSubmenu: false,
        expanded: false
      },
      
      // SECCIÓN CONFIGURACIÓN
      {
        id: 'section-configuracion',
        label: 'CONFIGURACIÓN',
        route: '',
        icon: '',
        visible: isAdmin,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'configuracion',
        label: 'Configuración del Sistema',
        route: '/configuracion',
        icon: 'bi-gear-fill',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'configuracion-general',
            label: 'Configuración General',
            route: '/configuracion/general',
            icon: 'bi-sliders',
            visible: isAdmin
          },
          {
            id: 'backup-restauracion',
            label: 'Backup y Restauración',
            route: '/configuracion/backup',
            icon: 'bi-cloud-arrow-up-fill',
            visible: isAdmin
          },
          {
            id: 'logs-sistema',
            label: 'Logs del Sistema',
            route: '/configuracion/logs',
            icon: 'bi-journal-text',
            visible: isAdmin
          }
        ]
      },
      
      // SECCIÓN CUENTA
      {
        id: 'section-cuenta',
        label: 'MI CUENTA',
        route: '',
        icon: '',
        visible: true,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'perfil',
        label: 'Perfil de Usuario',
        route: '/profile',
        icon: 'bi-person-circle',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'cambiar-password',
        label: 'Cambiar Contraseña',
        route: '/cambiar-password',
        icon: 'bi-key-fill',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'preferencias',
        label: 'Preferencias',
        route: '/preferencias',
        icon: 'bi-sliders',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'logout',
        label: 'Cerrar Sesión',
        route: '',
        icon: 'bi-box-arrow-left',
        visible: true,
        hasSubmenu: false,
        expanded: false
      }
    ];
  }

  private getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  onMenuItemClick(menuItem: MenuItem): void {
    if (menuItem.id === 'logout') {
      this.logout();
      return;
    }

    if (menuItem.hasSubmenu) {
      menuItem.expanded = !menuItem.expanded;
    }
  }

  // Método para alternar el sidebar
  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.sidebarToggle.emit();
  }

  onAreaChange(areaId: number): void {
    this.selectedAreaId = areaId;
    // Aquí puedes implementar la lógica para cambiar el contexto del área
    console.log('Área seleccionada:', areaId);
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role?.name === 'Administrador';
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
