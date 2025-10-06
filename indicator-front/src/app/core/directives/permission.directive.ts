import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';
import { AuthorizationService } from '../services/authorization.service';

@Directive({
  selector: '[appHasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private readonly authService = inject(AuthorizationService);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly viewContainer = inject(ViewContainerRef);

  private hasView = false;

  @Input() set appHasPermission(permission: string) {
    const hasPermission = this.checkPermission(permission);
    
    if (hasPermission && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasPermission && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  private checkPermission(permission: string): boolean {
    switch (permission) {
      case 'viewUsers':
        return this.authService.canViewUsers();
      case 'createUsers':
        return this.authService.canCreateUsers();
      case 'editUsers':
        return this.authService.canEditUsers();
      case 'deleteUsers':
        return this.authService.canDeleteUsers();
      case 'viewAreas':
        return this.authService.canViewAreas();
      case 'createAreas':
        return this.authService.canCreateAreas();
      case 'editAreas':
        return this.authService.canEditAreas();
      case 'deleteAreas':
        return this.authService.canDeleteAreas();
      case 'viewIndicators':
        return this.authService.canViewIndicators();
      case 'createIndicators':
        return this.authService.canCreateIndicators();
      case 'editIndicators':
        return this.authService.canEditIndicators();
      case 'deleteIndicators':
        return this.authService.canDeleteIndicators();
      case 'viewIndicatorRecords':
        return this.authService.canViewIndicatorRecords();
      case 'createIndicatorRecords':
        return this.authService.canCreateIndicatorRecords();
      case 'editIndicatorRecords':
        return this.authService.canEditIndicatorRecords();
      case 'deleteIndicatorRecords':
        return this.authService.canDeleteIndicatorRecords();
      case 'viewDashboard':
        return this.authService.canViewDashboard();
      case 'viewReports':
        return this.authService.canViewReports();
      case 'exportData':
        return this.authService.canExportData();
      case 'manageRoles':
        return this.authService.canManageRoles();
      case 'viewRoles':
        return this.authService.canViewRoles();
      case 'createRoles':
        return this.authService.canCreateRoles();
      case 'editRoles':
        return this.authService.canEditRoles();
      case 'deleteRoles':
        return this.authService.canDeleteRoles();
      default:
        return false;
    }
  }
}

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private readonly authService = inject(AuthorizationService);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly viewContainer = inject(ViewContainerRef);

  private hasView = false;

  @Input() set appHasRole(role: string) {
    const hasRole = this.checkRole(role);
    
    if (hasRole && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasRole && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  private checkRole(role: string): boolean {
    switch (role) {
      case 'admin':
        return this.authService.isAdmin();
      case 'gestor':
        return this.authService.isAdmin() || this.authService.isGestor();
      case 'user':
        return this.authService.isAuthenticated();
      default:
        return false;
    }
  }
}

@Directive({
  selector: '[appHasAreaAccess]',
  standalone: true
})
export class HasAreaAccessDirective {
  private readonly authService = inject(AuthorizationService);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly viewContainer = inject(ViewContainerRef);

  private hasView = false;

  @Input() set appHasAreaAccess(areaId: number) {
    const hasAccess = this.authService.hasAccessToArea(areaId);
    
    if (hasAccess && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasAccess && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}

@Directive({
  selector: '[appIsAdmin]',
  standalone: true
})
export class IsAdminDirective {
  private readonly authService = inject(AuthorizationService);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly viewContainer = inject(ViewContainerRef);

  private hasView = false;

  @Input() set appIsAdmin(show: boolean) {
    const isAdmin = this.authService.isAdmin();
    
    if (isAdmin && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!isAdmin && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}

@Directive({
  selector: '[appIsGestor]',
  standalone: true
})
export class IsGestorDirective {
  private readonly authService = inject(AuthorizationService);
  private readonly templateRef = inject(TemplateRef<any>);
  private readonly viewContainer = inject(ViewContainerRef);

  private hasView = false;

  @Input() set appIsGestor(show: boolean) {
    const isGestor = this.authService.isAdmin() || this.authService.isGestor();
    
    if (isGestor && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!isGestor && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
} 