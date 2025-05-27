import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {Location} from '@angular/common';
import {RouterLink} from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {saveAs} from 'file-saver';
import {RegisterUserService} from '../../../core/services/register-user.service';
import {CreateActivationRequestDto, CreateActivationResponseDto} from '../../../core/models/user.model';

@Component({
  selector: 'app-user-register-list',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './user-activations-list.component.html',
  styleUrl: './user-activations-list.component.css'
})
export class UserActivationsListComponent implements OnInit {

  private readonly registerUserService = inject(RegisterUserService);
  private location = inject(Location);

  inactiveUsers: CreateActivationResponseDto[] = [];
  successMessage = '';
  message: string = '';
  errorMessage = '';
  filteredInactiveUsers: CreateActivationResponseDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  ngOnInit() {
    this.getInactiveUsers();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filteredInactiveUser(term || '');
    })
  }

  goBack(): void {
    this.location.back();
  }

  getInactiveUsers(): void {
    this.registerUserService.getPagedInactiveUsers(this.currentPage, this.pageSize).subscribe({
      next: (response) => {
        console.log('Datos recibidos:', response);
        this.inactiveUsers = response.items;
        this.filteredInactiveUsers = response.items;
        this.totalCount = response.totalCount;
        this.errorMessage = '';
      },
      error: (error) => {
        console.error('Error al cargar áreas:', error);
        this.errorMessage = 'Error al cargar las áreas';
        this.inactiveUsers = [];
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
        autoTable(doc, {
          head: [['Nombre', 'Descripción']],
          body: requestDtos.map(indicador => [
            indicador.name,
          ]),
          startY: 10
        });
        doc.save('areas.pdf');
      },
      error: (error) => {
        console.error('Error al descargar PDF:', error);
      }
    });
  }

  downloadExcel(): void {
    this.registerUserService.getInactiveUsers().subscribe({
      next: (response) => {
        const allAreas = response.data;

        const data = allAreas.map(indicador => ({
          Nombre: indicador.name,
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Areas');

        const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
        saveAs(blob, 'areas.xlsx');
      },
      error: (error) => {
        console.error('Error al descargar Excel:', error);
      }
    });
  }

}
