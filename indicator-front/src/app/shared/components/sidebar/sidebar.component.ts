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
      {
        id: 'dashboard',
        label: 'Dashboard',
        route: '/dashboard',
        icon: 'bi-house-door-fill',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'asistente',
        label: 'Asistente',
        route: '/asistente',
        icon: 'bi-robot',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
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
        label: 'Indicadores',
        route: '/indicadores',
        icon: 'bi-graph-up-arrow',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'indicadores-list',
            label: 'Listar Indicadores',
            route: '/indicadores',
            icon: 'bi-list-ul',
            visible: true
          },
          {
            id: 'indicadores-nuevo',
            label: 'Nuevo Indicador',
            route: '/indicadores/nuevo',
            icon: 'bi-plus-circle',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'registro-indicador',
        label: 'Registros de Indicadores',
        route: '/registro-indicador',
        icon: 'bi-journal-text',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'registro-indicador-list',
            label: 'Listar Registros',
            route: '/registro-indicador',
            icon: 'bi-list-ul',
            visible: true
          },
          {
            id: 'registro-indicador-nuevo',
            label: 'Nuevo Registro',
            route: '/registro-indicador/nuevo',
            icon: 'bi-plus-circle',
            visible: true
          }
        ]
      },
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
        label: 'Áreas',
        route: '/areas',
        icon: 'bi-building',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'areas-list',
            label: 'Listar Áreas',
            route: '/areas',
            icon: 'bi-list-ul',
            visible: isAdmin
          },
          {
            id: 'areas-nuevo',
            label: 'Nueva Área',
            route: '/areas/nuevo',
            icon: 'bi-plus-circle',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'usuarios',
        label: 'Usuarios',
        route: '/usuarios',
        icon: 'bi-people-fill',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'usuarios-lista',
            label: 'Lista de usuarios',
            route: '/usuarios',
            icon: 'bi-list-ul',
            visible: isAdmin
          },
          {
            id: 'usuarios-buscar',
            label: 'Buscar usuario',
            route: '/usuarios/buscar',
            icon: 'bi-search',
            visible: isAdmin
          },
          {
            id: 'usuarios-crear',
            label: 'Crear usuario',
            route: '/registros/nuevo',
            icon: 'bi-person-plus-fill',
            visible: isAdmin
          },
          {
            id: 'usuarios-asignar-areas',
            label: 'Asignar áreas',
            route: '/usuarios/seleccionar-para-asignar',
            icon: 'bi-diagram-3-fill',
            visible: isAdmin
          },
          {
            id: 'usuarios-activaciones',
            label: 'Activaciones de Usuarios',
            route: '/registros',
            icon: 'bi-person-check-fill',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'roles',
        label: 'Roles',
        route: '/roles',
        icon: 'bi-shield-check',
        visible: isAdmin,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'roles-list',
            label: 'Listar Roles',
            route: '/roles',
            icon: 'bi-list-ul',
            visible: isAdmin
          },
          {
            id: 'roles-nuevo',
            label: 'Nuevo Rol',
            route: '/roles/nuevo',
            icon: 'bi-plus-circle',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'reportes',
        label: 'Reportes',
        route: '/reportes',
        icon: 'bi-file-earmark-text',
        visible: isAdmin,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'section-herramientas',
        label: 'HERRAMIENTAS',
        route: '',
        icon: '',
        visible: true,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
      },
      {
        id: 'notification-test',
        label: 'Prueba Notificaciones',
        route: '/notification-test',
        icon: 'bi-bell-fill',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'section-cuenta',
        label: 'CUENTA',
        route: '',
        icon: '',
        visible: true,
        hasSubmenu: false,
        expanded: false,
        isSectionTitle: true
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
