import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { debounceTime } from 'rxjs/operators';

export interface FilterOption {
  value: any;
  label: string;
}

export interface FilterConfig {
  placeholder: string;
  fields: string[];
  debounceTime?: number;
  showFilterButton?: boolean;
  areas?: FilterOption[];
  types?: FilterOption[];
  statuses?: FilterOption[];
  showAdvancedFilters?: boolean;
}

export interface FilterCriteria {
  searchTerm: string;
  areaId?: number;
  type?: string;
  status?: boolean;
}

@Component({
  selector: 'app-table-filter',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './table-filter.component.html',
  styleUrls: ['./table-filter.component.css'],
})
export class TableFilterComponent implements OnInit {
  @Input() config: FilterConfig = {
    placeholder: 'Buscar...',
    fields: ['name'],
    debounceTime: 300,
    showFilterButton: true,
    areas: [],
    types: [],
    statuses: [],
    showAdvancedFilters: false
  };

  @Output() filterChange = new EventEmitter<string>();
  @Output() filterButtonClick = new EventEmitter<void>();
  @Output() advancedFilterChange = new EventEmitter<FilterCriteria>();
  @Output() clearFilters = new EventEmitter<void>();

  searchControl = new FormControl('');
  filterForm!: FormGroup;
  showAdvancedFilters = false;

  ngOnInit(): void {
    // Inicializar el formulario de filtros avanzados
    this.filterForm = new FormGroup({
      searchTerm: new FormControl(''),
      areaId: new FormControl(null),
      type: new FormControl(null),
      status: new FormControl(null)
    });

    // Configurar el debounce para la búsqueda automática
    this.searchControl.valueChanges.pipe(
      debounceTime(this.config.debounceTime || 300)
    ).subscribe(value => {
      this.filterChange.emit(value || '');
    });

    // NO suscribirse automáticamente a cambios en el formulario
    // Solo se aplicarán cuando se presione el botón "Aplicar"
  }

  onFilterButtonClick(): void {
    // Emitir el valor actual del filtro
    this.filterButtonClick.emit();
    // También emitir el cambio de filtro para aplicar inmediatamente
    this.filterChange.emit(this.searchControl.value || '');
  }

  toggleAdvancedFilters(): void {
    this.showAdvancedFilters = !this.showAdvancedFilters;
  }

  clearFilter(): void {
    this.searchControl.setValue('');
  }

  onClearFilters(): void {
    this.filterForm.reset();
    this.clearFilters.emit();
  }

  onApplyFilters(): void {
    this.advancedFilterChange.emit(this.filterForm.value);
  }

  get areaIdControl(): FormControl {
    return this.filterForm.get('areaId') as FormControl;
  }

  get typeControl(): FormControl {
    return this.filterForm.get('type') as FormControl;
  }

  get statusControl(): FormControl {
    return this.filterForm.get('status') as FormControl;
  }

  protected readonly FormControl = FormControl;
}
