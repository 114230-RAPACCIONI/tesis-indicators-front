import {Component, inject, OnInit} from '@angular/core';
import {FormControl, ReactiveFormsModule} from "@angular/forms";
import {RouterLink} from '@angular/router';
import {AreaService} from '../../../core/services/area.service';
import {AreaDto} from '../../../core/models/area.model';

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

  areas: AreaDto[] = [];
  errorMessage = '';
  filteredAreas: AreaDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  itemsPerPage = 5;

  ngOnInit(): void {
    this.loadAreas();
    this.searchTerm.valueChanges.subscribe(term => {
      this.filterAreas(term || '');
    })
  }

  loadAreas(): void {
    this.areaService.getAreas().subscribe({
      next: (response: any) => {
        console.log('Respuesta completa:', response);

        if (response && response.data && Array.isArray(response.data)) {
          this.areas = response.data;
          this.filteredAreas = response.data;
          this.errorMessage = '';
        } else {
          console.warn('No se encontró data válida:', response);
          this.areas = [];
          this.filteredAreas = response.data;
          this.errorMessage = 'Formato de datos inválido';
        }
      },
      error: (error) => {
        console.error('Error al cargar roles:', error);
        this.errorMessage = 'Error al cargar los roles disponibles';
        this.areas = [];
      }
    })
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
}
