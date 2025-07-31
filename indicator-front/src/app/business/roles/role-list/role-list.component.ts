import { Component, inject, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from "@angular/forms";
import { RouterLink } from '@angular/router';
import { RoleService } from '../../../core/services/role.service';
import { RoleDto } from '../../../core/models/role.model';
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
  selector: 'app-role-list',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    HasPermissionDirective
  ],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.css'
})
export class RoleListComponent implements OnInit {

  private readonly roleService = inject(RoleService);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly authorizationService = inject(AuthorizationService);
  private readonly loadingService = inject(LoadingService);

  roles: RoleDto[] = [];
  message: string = '';
  roleIdToDelete?: number;
  confirmModal: any;
  filteredRoles: RoleDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.loadRoles();
    });
  }

  goBackOrDefault(defaultRoute: string = '/roles') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.loadRoles();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filteredRoles = this.filterRoles(term || '');
    })
  }

  loadRoles(): void {
    this.loadingService.show('Cargando roles...');
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
        this.filteredRoles = [...this.roles];
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar los roles');
        this.loadingService.hide();
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.loadRoles();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  filterRoles(searchTerm: string): RoleDto[] {
    if (!searchTerm.trim()) {
      return this.roles;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    return this.roles.filter(role =>
      role.name.toLowerCase().includes(searchTerm)
    );
  }

  openDeleteModal(roleId: number) {
    this.roleIdToDelete = roleId;

    const modalElement = document.getElementById('confirmDeleteModal');
    if (modalElement) {
      this.confirmModal = new bootstrap.Modal(modalElement);
      this.confirmModal.show();
    }

  }

  confirmDelete() {
    if (!this.roleIdToDelete) return;

    this.roleService.deleteRole(this.roleIdToDelete).subscribe({
      next: () => {
        this.loadRoles();
        this.toastService.success('El rol se eliminó correctamente.');
        this.confirmModal.hide();
      },
      error: () => {
        this.toastService.error('Error al eliminar el rol');
        this.confirmModal.hide();
      }
    });
  }


  downloadPDF(): void {
    this.toastService.info('Descargando PDF...');
    
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRoles = response.data;
        const doc = new jsPDF();
        
        // Título del documento
        doc.setFontSize(18);
        doc.text('Listado de Roles', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);
        
        autoTable(doc, {
          head: [['#', 'Nombre']],
          body: allRoles.map((role: RoleDto, index: number) => [
            index + 1,
            role.name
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
        
        doc.save('roles.pdf');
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
    
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.toastService.clear();
        const allRoles = response.data;
        
        // Preparar datos para Excel
        const excelData = allRoles.map((role: RoleDto, index: number) => ({
          '#': index + 1,
          'Nombre': role.name
        }));
        
        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Roles');
        
        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 25 },  // Nombre
          { wch: 50 }   // Descripción
        ];
        ws['!cols'] = colWidths;
        
        // Guardar archivo
        XLSX.writeFile(wb, 'roles.xlsx');
        this.toastService.success('Excel descargado correctamente');
      },
      error: (error: any) => {
        this.toastService.clear();
        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }


  onSearch(): void {
    if (!this.searchTerm.value?.trim()) {
      this.filteredRoles = [...this.roles];
      return;
    }

    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
        this.filteredRoles = this.roles.filter(role =>
          role.name.toLowerCase().includes(this.searchTerm.value?.toLowerCase() || '')
        );
      },
      error: (error: any) => {
        this.toastService.error('Error al buscar roles');
      }
    });
  }

  onRefresh(): void {
    this.roleService.getAllRoles().subscribe({
      next: (response: any) => {
        this.roles = response.data;
        this.filteredRoles = [...this.roles];
        this.toastService.success('Lista actualizada');
      },
      error: (err: any) => {
        this.toastService.error('Error al actualizar la lista');
      }
    });
  }
} 