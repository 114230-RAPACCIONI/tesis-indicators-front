import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {DatePipe, Location} from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {IndicatorRecordDto} from '../../../core/models/indicatorRecord.model';
import {IndicatorRecordsService} from '../../../core/services/indicator-records.service';
import {RouterLink} from '@angular/router';
import {ToastService} from '../../../core/services/toast.service';
import {AuthorizationService} from '../../../core/services/authorization.service';
import {HasPermissionDirective} from '../../../core/directives/permission.directive';
import { Router } from '@angular/router';
import {BadgeComponent} from '../../../shared/components/badges/badges.component';
declare var bootstrap: any;

@Component({
  selector: 'app-registros-list',
  imports: [
    FormsModule,
    RouterLink,
    ReactiveFormsModule,
    DatePipe,
    HasPermissionDirective,
    BadgeComponent
  ],
  templateUrl: './registros-list.component.html',
  styleUrl: './registros-list.component.css'
})
export class RegistrosListComponent implements OnInit {

  private readonly indicatorService = inject(IndicatorRecordsService);
  private location = inject(Location);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly authorizationService = inject(AuthorizationService);

  indicators: IndicatorRecordDto[] = [];
  indicatorIdToDelete?: number;
  confirmModal: any;
  filteredIndicators: IndicatorRecordDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  goBackOrDefault(defaultRoute: string = '/registros') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.loadIndicatorRecords();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filteredIndicators = this.filterIndicator(term || '');
    })

    this.getAllIndicators();
  }

  loadIndicatorRecords(): void {
    this.indicatorService.getPagedIndicator(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        // Filtrar registros basados en las áreas del usuario
        this.indicators = this.filterRecordsByUserAreas(response.items);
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
    this.loadIndicatorRecords();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  filterIndicator(searchTerm: string): IndicatorRecordDto[] {
    if (!searchTerm.trim()) {
      return this.indicators;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    return this.indicators.filter(indicator =>
      indicator.recordDate?.toLowerCase().includes(searchTerm)||
      indicator.indicatorName?.toLowerCase().includes(searchTerm) ||
      indicator.userFullName?.toLowerCase().includes(searchTerm)
    );
  }

  // Filtrar registros basados en las áreas del usuario
  private filterRecordsByUserAreas(records: IndicatorRecordDto[]): IndicatorRecordDto[] {
    return this.authorizationService.filterIndicatorRecordsByUserAreas(records);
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

    this.indicatorService.deleteIndicatorRecords(this.indicatorIdToDelete).subscribe({
      next: () => {
        this.loadIndicatorRecords();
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

    this.indicatorService.getIndicatorRecords().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allIndicators = response.data;
        // Filtrar registros para el PDF también
        const filteredRecords = this.filterRecordsByUserAreas(allIndicators);
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Registros de Indicadores', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

        autoTable(doc, {
          head: [['#', 'Usuario', 'Indicador', 'Fecha', 'Valor']],
          body: filteredRecords.map((record, index) => [
            index + 1,
            record.userFullName,
            record.indicatorName,
            new Date(record.recordDate).toLocaleDateString('es-ES'),
            record.total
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

        doc.save('registros-indicadores.pdf');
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

    this.indicatorService.getIndicatorRecords().subscribe({
      next: (response) => {
        this.toastService.clear();
        const allIndicators = response.data;
        // Filtrar registros para el Excel también
        const filteredRecords = this.filterRecordsByUserAreas(allIndicators);

        // Preparar datos para Excel
        const excelData = filteredRecords.map((record, index) => ({
          '#': index + 1,
          'Usuario': record.userFullName,
          'Indicador': record.indicatorName,
          'Fecha': new Date(record.recordDate).toLocaleDateString('es-ES'),
          'Valor': record.total
        }));

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Registros');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 20 },  // Usuario
          { wch: 25 },  // Indicador
          { wch: 15 },  // Fecha
          { wch: 10 }   // Valor
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'registros-indicadores.xlsx');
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
    this.indicatorService.getIndicatorRecords().subscribe({
      next: (response) => {
        this.indicators = this.filterRecordsByUserAreas(response.data);
      },
      error: (err) => {
        console.error('Error al cargar indicador:', err);
        this.toastService.error('Error al cargar los indicadores');
      }
    })
  }
}
