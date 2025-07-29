import { Component, OnInit } from '@angular/core';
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
        id: 'notification-test',
        label: 'Prueba Notificaciones',
        route: '/notification-test',
        icon: 'bi-bell-fill',
        visible: true,
        hasSubmenu: false,
        expanded: false
      },
      {
        id: 'usuarios',
        label: 'Usuarios',
        route: '/usuarios',
        icon: 'bi-people-fill',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'usuarios-lista',
            label: 'Lista de usuarios',
            route: '/usuarios',
            icon: 'bi-list-ul',
            visible: true
          },
          {
            id: 'usuarios-buscar',
            label: 'Buscar usuario',
            route: '/usuarios/buscar',
            icon: 'bi-search',
            visible: true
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
            route: '/usuarios/asignar-areas',
            icon: 'bi-diagram-3-fill',
            visible: isAdmin
          }
        ]
      },
      {
        id: 'areas',
        label: 'Áreas',
        route: '/areas',
        icon: 'bi-building',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'areas-list',
            label: 'Listar Áreas',
            route: '/areas',
            icon: 'bi-list-ul',
            visible: true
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
        id: 'registros',
        label: 'Registros',
        route: '/registros',
        icon: 'bi-journal-text',
        visible: true,
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'registros-list',
            label: 'Listar Registros',
            route: '/registros',
            icon: 'bi-list-ul',
            visible: true
          },
          {
            id: 'registros-nuevo',
            label: 'Nuevo Registro',
            route: '/registros/nuevo',
            icon: 'bi-plus-circle',
            visible: true
          }
        ]
      }
    ];
  }

  private getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  onMenuItemClick(menuItem: MenuItem): void {
    if (menuItem.hasSubmenu) {
      menuItem.expanded = !menuItem.expanded;
    }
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
