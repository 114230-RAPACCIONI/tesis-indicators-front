import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { IndicatorRecordDto } from '../../../core/models/indicatorRecord.model';
import { IndicatorRecordsService } from '../../../core/services/indicator-records.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { BadgeComponent } from '../../../shared/components/badges/badges.component';
import {HasPermissionDirective} from '../../../core/directives/permission.directive';
import { LoadingService } from '../../../core/services/loading.service';
import { inject } from '@angular/core';

@Component({
  selector: 'app-registros-list',
  imports: [CommonModule, DatePipe, ReactiveFormsModule, RouterLink, BadgeComponent, HasPermissionDirective],
  templateUrl: './registros-list.component.html',
  styleUrls: ['./registros-list.component.css']
})
export class RegistrosListComponent implements OnInit {
  records: IndicatorRecordDto[] = [];
  filteredRecords: IndicatorRecordDto[] = [];
  indicatorIdToDelete?: number;
  confirmModal: any;
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;
  private readonly loadingService = inject(LoadingService);

  constructor(
    private indicatorRecordsService: IndicatorRecordsService,
    private location: Location,
    private router: Router,
    private toastService: ToastService,
    private authorizationService: AuthorizationService
  ) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadRecords();
    });
  }

  goBackOrDefault(defaultRoute: string = '/registros') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.loadRecords();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filteredRecords = this.filterRecords(term || '');
    });
  }

  loadRecords(): void {
    this.loadingService.show('Cargando registros...');
    this.indicatorRecordsService.getPagedIndicatorRecords(this.currentPage, this.pageSize).subscribe({
      next: (response: any) => {
        this.records = response.items;
        this.totalCount = response.totalCount;
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar registros');
        this.loadingService.hide();
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.loadRecords();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  filterRecords(searchTerm: string): IndicatorRecordDto[] {
    if (!searchTerm.trim()) {
      return this.records;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    return this.records.filter(record =>
      record.recordDate?.toLowerCase().includes(searchTerm) ||
      record.indicatorName?.toLowerCase().includes(searchTerm) ||
      record.userFullName?.toLowerCase().includes(searchTerm)
    );
  }

  openDeleteModal(recordId: number) {
    this.indicatorIdToDelete = recordId;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new (window as any).bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }
  }

  confirmDelete() {
    if (!this.indicatorIdToDelete) return;

    this.indicatorRecordsService.deleteIndicatorRecord(this.indicatorIdToDelete).subscribe({
      next: (response: any) => {
        this.loadRecords();
        this.toastService.success('El registro se eliminó correctamente.');
        this.confirmModal.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al eliminar el registro');
        this.confirmModal.hide();
      }
    });
  }

  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');

    this.indicatorRecordsService.getAllIndicatorRecords().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRecords = response.data;
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Registros de Indicadores', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

        autoTable(doc, {
          head: [['#', 'Usuario', 'Indicador', 'Fecha', 'Valor']],
          body: allRecords.map((record: any, index: number) => [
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
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar PDF:', error);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  downloadExcel(): void {
    this.toastService.info('Descargando Excel...');

    this.indicatorRecordsService.getAllIndicatorRecords().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRecords = response.data;

        // Preparar datos para Excel
        const excelData = allRecords.map((record: any, index: number) => ({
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
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }
}
