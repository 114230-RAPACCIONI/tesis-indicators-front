import {Component, inject, OnInit} from '@angular/core';
import {Router, RouterLink} from '@angular/router';
import {AuthService} from '../../../core/services/auth.service';
import {AuthorizationService} from '../../../core/services/authorization.service';
import {CommonModule} from '@angular/common';

interface SubMenuItem {
  id: string;
  label: string;
  route: string;
  icon: string;
  visible: boolean;
  permission?: string;
}

interface MenuItem {
  id: string;
  label: string;
  route?: string;
  icon: string;
  visible: boolean;
  notifications: number;
  permission?: string;
  hasSubmenu?: boolean;
  expanded?: boolean;
  submenu?: SubMenuItem[];
}

@Component({
  selector: 'app-sidebar',
  imports: [
    RouterLink,
    CommonModule
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {

  private readonly authService = inject(AuthService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly router = inject(Router);

  menuItems: MenuItem[] = [];

  ngOnInit() {
    this.buildMenuItems();
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  private buildMenuItems() {
    this.menuItems = [
      {
        id: 'dashboard',
        label: 'Dashboard',
        route: '/dashboard',
        icon: 'bi bi-house',
        visible: this.canViewDashboard(),
        notifications: 0
      },
      {
        id: 'usuarios',
        label: 'Usuarios',
        icon: 'bi bi-people-fill',
        visible: this.canViewUsers(),
        notifications: this.getUserNotifications(),
        permission: 'viewUsers',
        hasSubmenu: true,
        expanded: false,
        submenu: [
          {
            id: 'usuarios-lista',
            label: 'Lista de usuarios',
            route: '/usuarios',
            icon: 'bi bi-list-ul',
            visible: this.canViewUsers()
          },
          {
            id: 'usuarios-buscar',
            label: 'Buscar usuario',
            route: '/usuarios/buscar',
            icon: 'bi bi-search',
            visible: this.canViewUsers()
          }
        ]
      },
      {
        id: 'areas',
        label: 'Áreas',
        route: '/areas',
        icon: 'bi bi-diagram-3-fill',
        visible: this.canViewAreas(),
        notifications: 0,
        permission: 'viewAreas'
      },
      {
        id: 'indicadores',
        label: 'Indicadores',
        route: '/indicadores',
        icon: 'bi bi-bar-chart-fill',
        visible: this.canViewIndicators(),
        notifications: this.getIndicatorNotifications(),
        permission: 'viewIndicators'
      },
      {
        id: 'registros-indicadores',
        label: 'Registros Indicadores',
        route: '/registro-indicador',
        icon: 'bi bi-bar-chart-line',
        visible: this.canViewIndicatorRecords(),
        notifications: this.getRecordNotifications(),
        permission: 'viewIndicatorRecords'
      },
      {
        id: 'registros',
        label: 'Registros',
        route: '/registros',
        icon: 'bi bi-journal-medical',
        visible: this.isAdmin(),
        notifications: 0,
        permission: 'viewUsers'
      }
    ];
  }

  toggleSubmenu(menuItem: MenuItem) {
    if (menuItem.hasSubmenu) {
      menuItem.expanded = !menuItem.expanded;
    }
  }

  onMenuItemClick(menuItem: MenuItem) {
    // Si tiene submenú, expandir/contraer
    if (menuItem.hasSubmenu) {
      this.toggleSubmenu(menuItem);
      return;
    }

    // Lógica adicional al hacer clic en un elemento del menú
    console.log(`Navegando a: ${menuItem.label}`);
    
    // Aquí podrías agregar analytics, tracking, etc.
    if (menuItem.notifications > 0) {
      // Limpiar notificaciones al hacer clic
      menuItem.notifications = 0;
    }
  }

  onSubmenuItemClick(subItem: SubMenuItem) {
    console.log(`Navegando a submenú: ${subItem.label}`);
  }

  private getUserNotifications(): number {
    // Simular notificaciones de usuarios pendientes
    return this.isAdmin() ? Math.floor(Math.random() * 3) : 0;
  }

  private getIndicatorNotifications(): number {
    // Simular notificaciones de indicadores sin datos recientes
    return this.canViewIndicators() ? Math.floor(Math.random() * 5) : 0;
  }

  private getRecordNotifications(): number {
    // Simular notificaciones de registros pendientes
    return this.canViewIndicatorRecords() ? Math.floor(Math.random() * 2) : 0;
  }

  // Métodos de autorización para usar en el template
  isAdmin(): boolean {
    return this.authorizationService.isAdmin();
  }

  isGestor(): boolean {
    return this.authorizationService.isGestor();
  }

  isUser(): boolean {
    return this.authorizationService.isUser();
  }

  canViewUsers(): boolean {
    return this.authorizationService.canViewUsers();
  }

  canViewAreas(): boolean {
    return this.authorizationService.canViewAreas();
  }

  canViewIndicators(): boolean {
    return this.authorizationService.canViewIndicators();
  }

  canViewIndicatorRecords(): boolean {
    return this.authorizationService.canViewIndicatorRecords();
  }

  canViewDashboard(): boolean {
    return this.authorizationService.canViewDashboard();
  }

  canViewReports(): boolean {
    return this.authorizationService.canViewReports();
  }

  getCurrentUserRoleName(): string {
    return this.authorizationService.getCurrentUserRoleName();
  }

  getCurrentUserAreaNames(): string[] {
    return this.authorizationService.getCurrentUserAreaNames();
  }

  hasMultipleAreas(): boolean {
    return this.authorizationService.hasMultipleAreas();
  }

  getPrimaryAreaName(): string {
    const primaryArea = this.authorizationService.getPrimaryArea();
    return primaryArea?.name || 'Sin área asignada';
  }
}
