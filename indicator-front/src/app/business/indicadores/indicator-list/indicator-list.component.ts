import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Location} from '@angular/common';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {saveAs} from 'file-saver';
import {IndicatorDto} from '../../../core/models/indicator.model';
import {IndicatorService} from '../../../core/services/indicator.service';
import {RouterLink} from '@angular/router';
declare var bootstrap: any;

@Component({
  selector: 'app-indicator-list',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './indicator-list.component.html',
  styleUrl: './indicator-list.component.css'
})
export class IndicatorListComponent implements OnInit {

  private readonly indicatorService = inject(IndicatorService);
  private location = inject(Location);

  indicators: IndicatorDto[] = [];
  successMessage = '';
  message: string = '';
  indicatorIdToDelete?: number;
  confirmModal: any;
  errorMessage = '';
  filteredIndicators: IndicatorDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.loadIndicators();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterIndicator(term || '');
    })

    this.getAllIndicators();
  }

  loadIndicators(): void {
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
    this.loadIndicators();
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
      indicator.name.toLowerCase().includes(searchTerm) ||
      indicator.description?.toLowerCase().includes(searchTerm)||
      indicator.area?.name?.toLowerCase().includes(searchTerm)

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

    this.indicatorService.deleteIndicator(this.indicatorIdToDelete).subscribe({
      next: () => {
        this.loadIndicators();
        this.successMessage ='El Indicador se elimino correctamente.';
        this.confirmModal.hide();
        this.message = 'El Indicador se elimino correctamente.';
        setTimeout(() => (this.successMessage = 'El Indicador se elimino correctamente.'), 3000);
      },
      error: () => {
        alert('Error al eliminar el Indicador');

        this.confirmModal.hide();
        this.message = 'Error al eliminar el Indicador.';
      }
    });
  }


  downloadPDF(): void {
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        const allIndicators = response.data;
        const doc = new jsPDF();
        autoTable(doc, {
          head: [['Nombre', 'Descripción', 'Área']],
          body: allIndicators.map(indicador => [
            indicador.name,
            indicador.description,
            indicador.area.name,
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

  downloadExcel(): void {
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        const allIndicators = response.data;

        const data = allIndicators.map(indicador => ({
          Nombre: indicador.name,
          Descripcion: indicador.description,
          Area: indicador.area.name,
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Indicadores');

        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, 'indicadores.xlsx');
      },
      error: (error) => {
        console.error('Error al descargar Excel:', error);
      }
    });
  }

  private getAllIndicators() {
    this.indicatorService.getIndicators().subscribe({
      next: (response) => {
        this.indicators = response.data;
      },
      error: (err) => {
        console.error('Error al cargar indicador:', err);
      }
    })
  }
}
