import { Component, inject, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { RouterLink } from '@angular/router';
import { AreaService } from '../../../core/services/area.service';
import { AreaDto } from '../../../core/models/area.model';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Location } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { ToastService } from '../../../core/services/toast.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { HasPermissionDirective } from '../../../core/directives/permission.directive';
import { LoadingService } from '../../../core/services/loading.service';
declare var bootstrap: any;


@Component({
  selector: 'app-area-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    HasPermissionDirective
  ],
  templateUrl: './area-list.component.html',
  styleUrl: './area-list.component.css'
})
export class AreaListComponent implements OnInit {

  private readonly areaService = inject(AreaService);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly loadingService = inject(LoadingService);

  areas: AreaDto[] = [];
  message: string = '';
  areaIdToDelete?: number;
  confirmModal: any;
  filteredAreas: AreaDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadAreas();
      this.getAllAreas();
    });
  }

  goBackOrDefault(defaultRoute: string = '/areas') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.loadAreas();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filteredAreas = this.filterAreas(term || '');
    })

    this.getAllAreas();
  }

  loadAreas(): void {
    this.loadingService.show('Cargando áreas...');
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
        this.filteredAreas = [...this.areas];
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar las áreas');
        this.loadingService.hide();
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

  filterAreas(searchTerm: string): AreaDto[] {
    if (!searchTerm.trim()) {
      return this.areas;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    return this.areas.filter(area =>
      area.name.toLowerCase().includes(searchTerm) ||
      area.description?.toLowerCase().includes(searchTerm)
    );
  }

  // Filtrar áreas basadas en los permisos del usuario
  private filterAreasByUserPermissions(areas: AreaDto[]): AreaDto[] {
    if (this.authorizationService.isAdmin()) {
      return areas; // Admin ve todas las áreas
    }
    
    // Para otros roles, solo mostrar las áreas a las que tienen acceso
    const userAreaIds = this.authorizationService.getUserAreaIds();
    return areas.filter(area => userAreaIds.includes(area.id));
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
        this.toastService.success('El área se eliminó correctamente.');
        this.confirmModal.hide();
      },
      error: () => {
        this.toastService.error('Error al eliminar el área');
        this.confirmModal.hide();
      }
    });
  }


  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');
    
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allAreas = response.data;
        // Filtrar áreas para el PDF también
        const filteredAreas = this.filterAreasByUserPermissions(allAreas);
        const doc = new jsPDF();
        
        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Áreas', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);
        
        autoTable(doc, {
          head: [['#', 'Nombre', 'Descripción']],
          body: filteredAreas.map((area, index) => [
            index + 1,
            area.name,
            area.description || 'Sin descripción'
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
        
        doc.save('areas.pdf');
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
    
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allAreas = response.data;
        // Filtrar áreas para el Excel también
        const filteredAreas = this.filterAreasByUserPermissions(allAreas);
        
        // Preparar datos para Excel
        const excelData = filteredAreas.map((area, index) => ({
          '#': index + 1,
          'Nombre': area.name,
          'Descripción': area.description || 'Sin descripción'
        }));
        
        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Áreas');
        
        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre
          { wch: 50 }   // Descripción
        ];
        ws['!cols'] = colWidths;
        
        // Guardar archivo
        XLSX.writeFile(wb, 'areas.xlsx');
        this.toastService.success('Excel descargado correctamente');
      },
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }

  private getAllAreas() {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = this.filterAreasByUserPermissions(response.data);
      },
      error: (err: any) => {
        console.error('Error al cargar áreas:', err);
        this.toastService.error('Error al cargar las áreas');
      }
    })
  }

  onSearch(): void {
    if (!this.searchTerm.value?.trim()) {
      this.filteredAreas = [...this.areas];
      return;
    }

    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
        this.filteredAreas = this.areas.filter(area =>
          area.name.toLowerCase().includes(this.searchTerm.value?.toLowerCase() || '') ||
          area.description?.toLowerCase().includes(this.searchTerm.value?.toLowerCase() || '')
        );
      },
      error: (error: any) => {
        this.toastService.error('Error al buscar áreas');
      }
    });
  }

  onRefresh(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
        this.filteredAreas = [...this.areas];
        this.toastService.success('Lista actualizada');
      },
      error: (err: any) => {
        this.toastService.error('Error al actualizar la lista');
      }
    });
  }
}
