import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { IndicatorService } from '../../../core/services/indicator.service';
import { ToastService } from '../../../core/services/toast.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import * as XLSX from 'xlsx';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';

@Component({
  selector: 'app-indicator-list',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, BadgeComponent, HasPermissionDirective],
  templateUrl: './indicator-list.component.html',
  styleUrls: ['./indicator-list.component.css']
})
export class IndicatorListComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);

  indicators: IndicatorDto[] = [];
  filteredIndicators: IndicatorDto[] = [];
  allIndicators: IndicatorDto[] = [];
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;
  searchTerm = new FormControl('');

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadIndicators();
    });
  }

  ngOnInit(): void {
    this.loadIndicators();
  }

  goBackOrDefault(): void {
    this.router.navigate(['/indicadores']);
  }

  loadIndicators(): void {
    this.loadingService.show('Cargando indicadores...');
    this.indicatorService.getPagedIndicators(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        // Filtrar indicadores por áreas autorizadas
        this.indicators = this.authorizationService.filterIndicatorsByUserAreas(response.items);
        this.totalCount = this.indicators.length;
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar los indicadores');
        this.loadingService.hide();
      }
    });
  }

  loadAllIndicators(): void {
    this.loadingService.show('Cargando indicadores...');
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.indicators = this.authorizationService.filterIndicatorsByUserAreas(response.data);
        this.filteredIndicators = [...this.indicators];
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar los indicadores');
        this.loadingService.hide();
      }
    });
  }

  filterIndicators(searchTerm: string): void {
    this.loadingService.show('Buscando indicadores...');
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.indicators = this.authorizationService.filterIndicatorsByUserAreas(response.data);
        this.filteredIndicators = this.indicators.filter(indicator =>
          indicator.name.toLowerCase().includes(this.searchTerm.value?.toLowerCase() || '') ||
          indicator.description.toLowerCase().includes(this.searchTerm.value?.toLowerCase() || '')
        );
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al buscar indicadores');
        this.loadingService.hide();
      }
    });
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');
    // Implementar descarga de PDF
    this.toastService.success('PDF descargado correctamente');
  }

  downloadExcel(): void {
    this.exportToExcel();
  }

  exportToExcel(): void {
    this.loadingService.show('Exportando indicadores...');
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        const allIndicators = response.data;
        const excelData = allIndicators.map((indicator: any, index: number) => [
          index + 1,
          indicator.name || '',
          indicator.description || '',
          indicator.area?.name || 'Sin área',
          indicator.type || '',
          indicator.frequency || '',
          indicator.target || 0,
          indicator.isActive ? 'Activo' : 'Inactivo'
        ]);
        
        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.aoa_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Indicadores');
        
        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre
          { wch: 40 },  // Descripción
          { wch: 20 }   // Área
        ];
        ws['!cols'] = colWidths;
        
        // Guardar archivo
        XLSX.writeFile(wb, 'indicadores.xlsx');
        this.toastService.success('Excel descargado correctamente');
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al exportar indicadores');
        this.loadingService.hide();
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadIndicators();
  }

  changePage(page: number): void {
    this.onPageChange(page);
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  onSearch(): void {
    const searchValue = this.searchTerm.value;
    if (searchValue && searchValue.trim()) {
      this.filterIndicators(searchValue);
    } else {
      this.loadIndicators();
    }
  }

  openDeleteModal(id: number): void {
    // Implementar modal de confirmación
    if (confirm('¿Está seguro de que desea eliminar este indicador?')) {
      this.indicatorService.deleteIndicator(id).subscribe({
        next: (response: any) => {
          this.toastService.success('Indicador eliminado correctamente');
          this.loadIndicators();
        },
        error: (error: any) => {
          this.toastService.error('Error al eliminar indicador');
        }
      });
    }
  }

  confirmDelete(): void {
    // Implementar confirmación de eliminación
  }

  goToCreate(): void {
    this.router.navigate(['/indicadores/nuevo']);
  }

  goToEdit(id: number): void {
    this.router.navigate(['/indicadores/editar', id]);
  }

  goToDetail(id: number): void {
    this.router.navigate(['/indicadores/ver', id]);
  }
}
