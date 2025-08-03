import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface PaginationConfig {
  currentPage: number;
  pageSize: number;
  totalCount: number;
  pageSizeOptions: number[];
}

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css'],
})
export class PaginationComponent implements OnChanges {
  @Input() config!: PaginationConfig;
  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['config']) {
      console.log('Pagination config changed:', this.config);
    }
  }

  get totalPages(): number {
    return Math.ceil(this.config.totalCount / this.config.pageSize);
  }

  get totalCount(): number {
    return Math.ceil(this.config.totalCount)
  }

  get startIndex(): number {
    return (this.config.currentPage - 1) * this.config.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.config.currentPage * this.config.pageSize, this.config.totalCount);
  }

  onPageSizeChange(newPageSize: number): void {
    // Validar que el nuevo tamaño sea válido
    if (this.config.pageSizeOptions.includes(newPageSize)) {
      this.pageSizeChange.emit(newPageSize);
    }
  }

  onSelectChange(event: any): void {
    const newPageSize = parseInt(event.target.value);
    this.onPageSizeChange(newPageSize);
  }

  onPageChange(page: number): void {
    // Validar que la página esté dentro del rango válido
    if (page >= 1 && page <= this.totalPages) {
      this.pageChange.emit(page);
    }
  }
}
