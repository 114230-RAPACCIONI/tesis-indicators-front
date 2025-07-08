import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {DatePipe, Location} from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {IndicatorRecordDto} from '../../../core/models/indicatorRecord.model';
import {IndicatorRecordsService} from '../../../core/services/indicator-records.service';
import {RouterLink} from '@angular/router';
declare var bootstrap: any;

@Component({
  selector: 'app-registros-list',
  imports: [
    FormsModule,
    RouterLink,
    ReactiveFormsModule,
    DatePipe
  ],
  templateUrl: './registros-list.component.html',
  styleUrl: './registros-list.component.css'
})
export class RegistrosListComponent implements OnInit {

  private readonly indicatorService = inject(IndicatorRecordsService);
  private location = inject(Location);

  indicators: IndicatorRecordDto[] = [];
  successMessage = '';
  message: string = '';
  indicatorIdToDelete?: number;
  confirmModal: any;
  errorMessage = '';
  filteredIndicators: IndicatorRecordDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.loadIndicatorRecords();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterIndicator(term || '');
    })

    this.getAllIndicators();
  }

  loadIndicatorRecords(): void {
    this.indicatorService.getPagedIndicator(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.indicators = response.items;
        this.filteredIndicators = response.items;
        this.totalCount = response.totalCount;
        this.errorMessage = '';
      },
      error: (error) => {
        console.error('Error al cargar indicador:', error);
        this.errorMessage = 'Error al cargar los indicadores';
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

  filterIndicator(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredIndicators = this.indicators;
      return;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    this.filteredIndicators = this.indicators.filter(indicator =>
      indicator.recordDate?.toLowerCase().includes(searchTerm)||
      indicator.indicatorName?.toLowerCase().includes(searchTerm) ||
      indicator.userFullName?.toLowerCase().includes(searchTerm)
    );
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
        this.successMessage ='El Indicador se elimino correctamente.';
        this.confirmModal.hide();
        this.message = 'El Indicador se elimino correctamente.';

        setTimeout(() => (
          this.successMessage = 'El Indicador se elimino correctamente.'
        ), 3000);
      },
      error: () => {
        alert('Error al eliminar el Indicador');

        this.confirmModal.hide();
        this.message = 'Error al eliminar el Indicador.';
      }
    });
  }


  downloadPDF(): void {
    this.indicatorService.getIndicatorRecords().subscribe({
      next: (response) => {
        const allIndicators = response.data;
        const doc = new jsPDF();
        autoTable(doc, {
          head: [['Nombre', 'Descripción', 'Área']],
          body: allIndicators.map(indicador => [
            indicador.indicatorName,
            indicador.recordDate,
            indicador.userFullName,
          ]),
          startY: 10
        });
        doc.save('indicadores.pdf');
      },
      error: (error) => {
        console.error('Error al descargar PDF:', error);
      }
    });
  }

  private getAllIndicators() {
    this.indicatorService.getIndicatorRecords().subscribe({
      next: (response) => {
        this.indicators = response.data;
      },
      error: (err) => {
        console.error('Error al cargar indicador:', err);
      }
    })
  }
}
