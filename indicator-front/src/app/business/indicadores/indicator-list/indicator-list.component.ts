import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Location} from '@angular/common';
import { Router } from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {IndicatorDto} from '../../../core/models/indicator.model';
import {IndicatorService} from '../../../core/services/indicator.service';
import {RouterLink} from '@angular/router';
import {ToastService} from '../../../core/services/toast.service';
import {AuthorizationService} from '../../../core/services/authorization.service';
import {HasPermissionDirective} from '../../../core/directives/permission.directive';
import {BadgeComponent} from '../../../shared/components/badges/badges.component';
declare var bootstrap: any;

@Component({
  selector: 'app-indicator-list',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
    HasPermissionDirective,
    BadgeComponent
  ],
  templateUrl: './indicator-list.component.html',
  styleUrl: './indicator-list.component.css'
})
export class IndicatorListComponent implements OnInit {

  private readonly indicatorService = inject(IndicatorService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly authorizationService = inject(AuthorizationService);

  indicators: IndicatorDto[] = [];
  indicatorIdToDelete?: number;
  confirmModal: any;
  filteredIndicators: IndicatorDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  goBackOrDefault(defaultRoute: string = '/indicadores') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.loadIndicators();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filteredIndicators = this.filterIndicator(term || '');
    })

    this.getAllIndicators();
  }

  loadIndicators(): void {
    this.indicatorService.getPagedIndicator(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        // Filtrar indicadores basados en las áreas del usuario
        this.indicators = this.filterIndicatorsByUserAreas(response.items);
        this.filteredIndicators = this.indicators;
        this.totalCount = this.indicators.length; // Ajustar el conteo total
      },
      error: (error) => {
        console.error('Error al cargar indicador:', error);
        this.toastService.error('Error al cargar los indicadores');
        this.indicators = [];
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.loadIndicators();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  filterIndicator(searchTerm: string): IndicatorDto[] {
    if (!searchTerm.trim()) {
      return this.indicators;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    return this.indicators.filter(indicator =>
      indicator.name.toLowerCase().includes(searchTerm) ||
      indicator.description?.toLowerCase().includes(searchTerm)||
      indicator.area?.name?.toLowerCase().includes(searchTerm)

    );
  }

  // Filtrar indicadores basados en las áreas del usuario
  private filterIndicatorsByUserAreas(indicators: IndicatorDto[]): IndicatorDto[] {
    return this.authorizationService.filterIndicatorsByUserAreas(indicators);
  }

  openDeleteModal(areaId: number) {
    this.indicatorIdToDelete = areaId;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }

  }

  confirmDelete() {
    if (!this.indicatorIdToDelete) return;

    this.indicatorService.deleteIndicator(this.indicatorIdToDelete).subscribe({
      next: () => {
        this.loadIndicators();
        this.toastService.success('El Indicador se eliminó correctamente.');
        this.confirmModal.hide();
      },
      error: () => {
        this.toastService.error('Error al eliminar el Indicador');
        this.confirmModal.hide();
      }
    });
  }


  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');
    
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allIndicators = response.data;
        // Filtrar indicadores para el PDF también
        const filteredIndicators = this.filterIndicatorsByUserAreas(allIndicators);
        const doc = new jsPDF();
        
        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Indicadores', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);
        
        autoTable(doc, {
          head: [['#', 'Nombre', 'Descripción', 'Área']],
          body: filteredIndicators.map((indicator, index) => [
            index + 1,
            indicator.name,
            indicator.description || 'Sin descripción',
            indicator.area.name
          ]),
          startY: 35,
          styles: {
            fontSize: 9,
            cellPadding: 3
          },
          headStyles: {
            fillColor: [66, 139, 202],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [245, 245, 245]
          }
        });
        
        doc.save('indicadores.pdf');
        this.toastService.success('PDF descargado correctamente');
      },
      error: (error) => {
        this.toastService.clear();
        console.error('Error al descargar PDF:', error);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  downloadExcel(): void {
    this.toastService.info('Descargando Excel...');
    
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allIndicators = response.data;
        // Filtrar indicadores para el Excel también
        const filteredIndicators = this.filterIndicatorsByUserAreas(allIndicators);
        
        // Preparar datos para Excel
        const excelData = filteredIndicators.map((indicator, index) => ({
          '#': index + 1,
          'Nombre': indicator.name,
          'Descripción': indicator.description || 'Sin descripción',
          'Área': indicator.area.name
        }));
        
        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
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
      },
      error: (error) => {
        this.toastService.clear();
        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }

  private getAllIndicators() {
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        this.indicators = this.filterIndicatorsByUserAreas(response.data);
      },
      error: (err) => {
        console.error('Error al cargar indicador:', err);
        this.toastService.error('Error al cargar los indicadores');
      }
    })
  }
}
