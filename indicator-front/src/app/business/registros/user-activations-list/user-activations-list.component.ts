import {Component, inject, OnInit, OnDestroy, AfterViewInit, ChangeDetectorRef} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {Location} from '@angular/common';
import {RouterLink} from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {saveAs} from 'file-saver';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import {RegisterUserService} from '../../../core/services/register-user.service';
import {CreateActivationResponseDto} from '../../../core/models/user.model';
import {ToastService} from '../../../core/services/toast.service';
import {LoadingService} from '../../../core/services/loading.service';
import {BadgeComponent} from '../../../shared/components/badges/badges.component';

@Component({
  selector: 'app-user-register-list',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './user-activations-list.component.html',
  styleUrl: './user-activations-list.component.css'
})
export class UserActivationsListComponent implements OnInit, OnDestroy, AfterViewInit {

  private readonly registerUserService = inject(RegisterUserService);
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();
  private isLoading = false;

  inactiveUsers: CreateActivationResponseDto[] = [];
  filteredInactiveUsers: CreateActivationResponseDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  ngOnInit() {
    this.getInactiveUsers();
    this.searchTerm.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.filteredInactiveUser(term || '');
    });
  }

  ngAfterViewInit(): void {
    // Forzar detección de cambios después de que la vista esté inicializada
    setTimeout(() => {
      this.cdr.detectChanges();
    }, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goBack(): void {
    this.location.back();
  }

  getInactiveUsers(): void {
    if (this.isLoading) return; // Evitar cargas duplicadas
    
    this.isLoading = true;
    this.loadingService.show('Cargando usuarios inactivos...');
    this.registerUserService.getPagedInactiveUsers(this.currentPage, this.pageSize).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        this.inactiveUsers = response.items;
        this.filteredInactiveUsers = response.items;
        this.totalCount = response.totalCount;
        this.loadingService.hide();
        this.isLoading = false;
        
        // Forzar detección de cambios después de cargar datos
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      },
      error: (error) => {
        console.error('Error al cargar usuarios inactivos:', error);
        this.toastService.error('Error al cargar los usuarios inactivos');
        this.inactiveUsers = [];
        this.loadingService.hide();
        this.isLoading = false;
      }
    });
  }

  changePage(page: number) {
    if (page < 1 || page > this.totalPages()) return;
    this.currentPage = page;
    this.getInactiveUsers();
  }

  totalPages(): number {
    return Math.ceil(this.totalCount / this.pageSize);
  }

  filteredInactiveUser(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredInactiveUsers = this.inactiveUsers;
      return;
    }

    searchTerm = searchTerm.toLowerCase().trim();
    this.filteredInactiveUsers = this.inactiveUsers.filter(inactiveUsers =>
      inactiveUsers.name.toLowerCase().includes(searchTerm) ||
      inactiveUsers.email.toLowerCase().includes(searchTerm) ||
      inactiveUsers.lastName.toLowerCase().includes(searchTerm)
    );
  }

  downloadPDF(): void {


    this.registerUserService.getInactiveUsers().subscribe({
      next: (response) => {

        const requestDtos = response.data;
        const doc = new jsPDF();

        // Título del documento
        doc.setFontSize(18);
        doc.text('Registros de Activación de Usuarios', 14, 22);
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString('es-ES')}`, 14, 30);

        autoTable(doc, {
          head: [['#', 'Nombre Completo', 'Email', 'Rol', 'Área']],
          body: requestDtos.map((user, index) => [
            index + 1,
            `${user.name} ${user.lastName || ''}`,
            user.email,
            user.role.name,
            user.area.name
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

        doc.save('activaciones-usuarios.pdf');
        this.toastService.success('PDF descargado correctamente');
      },
      error: (error) => {

        console.error('Error al descargar PDF:', error);
        this.toastService.error('Error al generar el PDF');
      }
    });
  }

  downloadExcel(): void {


    this.registerUserService.getInactiveUsers().subscribe({
      next: (response) => {

        const requestDtos = response.data;

        // Preparar datos para Excel
        const excelData = requestDtos.map((user, index) => ({
          '#': index + 1,
          'Nombre Completo': `${user.name} ${user.lastName || ''}`,
          'Email': user.email,
          'Rol': user.role.name,
          'Área': user.area.name
        }));

        // Crear workbook y worksheet
        const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet(excelData);
        const wb: XLSX.WorkBook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Activaciones');

        // Ajustar ancho de columnas
        const colWidths = [
          { wch: 5 },   // #
          { wch: 30 },  // Nombre Completo
          { wch: 25 },  // Email
          { wch: 15 },  // Rol
          { wch: 20 }   // Área
        ];
        ws['!cols'] = colWidths;

        // Guardar archivo
        XLSX.writeFile(wb, 'activaciones-usuarios.xlsx');
        this.toastService.success('Excel descargado correctamente');
      },
      error: (error) => {

        console.error('Error al descargar Excel:', error);
        this.toastService.error('Error al generar el Excel');
      }
    });
  }

  protected readonly Math = Math;
}
