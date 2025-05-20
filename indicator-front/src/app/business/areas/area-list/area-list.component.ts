import {Component, inject, OnInit} from '@angular/core';
import {FormControl, ReactiveFormsModule} from "@angular/forms";
import {ActivatedRoute, RouterLink} from '@angular/router';
import {AreaService} from '../../../core/services/area.service';
import {AreaDto} from '../../../core/models/area.model';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {saveAs} from 'file-saver';
import {Location} from '@angular/common';
declare var bootstrap: any;


@Component({
  selector: 'app-area-list',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './area-list.component.html',
  styleUrl: './area-list.component.css'
})
export class AreaListComponent implements OnInit {

  private readonly areaService = inject(AreaService);
  private location = inject(Location);

  areas: AreaDto[] = [];
  successMessage: boolean = false;
  message: string = '';
  areaIdToDelete?: number;
  confirmModal: any;
  errorMessage = '';
  filteredAreas: AreaDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.loadAreas();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterAreas(term || '');
    })
  }

  loadAreas(): void {
    this.areaService.getPagedAreas(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        this.areas = response.items;
        this.filteredAreas = response.items; // para búsqueda
        this.totalCount = response.totalCount;
        this.errorMessage = '';
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
        this.errorMessage = 'Error al cargar las áreas';
        this.areas = [];
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.loadAreas();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  filterAreas(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredAreas = this.areas;
      return;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    this.filteredAreas = this.areas.filter(users =>
      users.name.toLowerCase().includes(searchTerm) ||
      users.description?.toLowerCase().includes(searchTerm)
    );
  }

  openDeleteModal(areaId: number) {
    this.areaIdToDelete = areaId;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }

  }

  confirmDelete() {
    if (!this.areaIdToDelete) return;

    this.areaService.deleteArea(this.areaIdToDelete).subscribe({
      next: () => {
        this.loadAreas();
        this.successMessage = true;
        this.confirmModal.hide();
        this.message = 'El Área se elimino correctamente.';
        setTimeout(() => (this.successMessage = false), 3000);
      },
      error: () => {
        alert('Error al eliminar el área');

        this.confirmModal.hide();
        this.message = 'Error al eliminar el área.';
      }
    });
  }


  downloadPDF(): void {
    const doc = new jsPDF();

    autoTable(doc, {
      head: [['Nombre', 'Descripcion']],
      body: this.filteredAreas.map(user => [
        `${user.name} `,
        user.description,
      ]),
      startY: 10
    });

    doc.save('areas.pdf');
  }

  downloadExcel(): void {
    const data = this.filteredAreas.map(user => ({
      Nombre: `${user.name} `,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Areas');

    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(blob, 'areas.xlsx');
  }
}
