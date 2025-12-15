import { Component, inject, ChangeDetectorRef, AfterViewInit, ChangeDetectionStrategy, OnDestroy } from '@angular/core';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { RouterOutlet, NavigationEnd } from '@angular/router';
import { LoadingComponent } from '../loading/loading.component';
import { LoadingService } from '../../../core/services/loading.service';
import { ToastService } from '../../../core/services/toast.service';
import { CommonModule } from '@angular/common';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [
    SidebarComponent,
    RouterOutlet,
    HeaderComponent,
    FooterComponent,
    LoadingComponent,
    CommonModule
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LayoutComponent implements AfterViewInit, OnDestroy {
  public readonly loadingService = inject(LoadingService);
  public readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private destroy$ = new Subject<void>();

  // Estado del sidebar
  public sidebarCollapsed = false;

  constructor(private cdr: ChangeDetectorRef) {
    // Escuchar cambios de navegación para forzar detección de cambios y limpiar loading
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      // Limpiar cualquier estado de loading que pueda haber quedado de navegaciones anteriores
      // Esto asegura que al navegar a un componente, no haya loadings activos
      this.loadingService.clearAll();
      
      // Forzar detección de cambios después de la navegación
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 100);
    });
  }

  ngAfterViewInit() {
    // Forzar detección de cambios después de la inicialización
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Método para alternar el estado del sidebar
  toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
    this.cdr.detectChanges();
  }
}
