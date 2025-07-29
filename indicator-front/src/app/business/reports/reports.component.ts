import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReportService, IndicatorSummaryDto, AreaSummaryDto, ReportFilters } from '../../core/services/report.service';
import { AreaService } from '../../core/services/area.service';
import { LoadingService } from '../../core/services/loading.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  areas: any[] = [];
  selectedAreaId: number | null = null;
  fromDate: Date = new Date();
  toDate: Date = new Date();
  indicatorSummaries: IndicatorSummaryDto[] = [];
  areaSummary: AreaSummaryDto | null = null;
  loading = false;
  showAreaSummary = false;
  showIndicatorDetails = false;

  constructor(
    private reportService: ReportService,
    private areaService: AreaService,
    private loadingService: LoadingService,
    private toastService: ToastService
  ) {
    this.fromDate.setDate(this.fromDate.getDate() - 30); // Últimos 30 días por defecto
  }

  ngOnInit(): void {
    this.loadAreas();
  }

  loadAreas(): void {
    this.areaService.getAllAreas().subscribe({
      next: (response: any) => {
        if (response.success) {
          this.areas = response.data;
        }
      },
      error: (error: any) => {
        this.toastService.showError('Error al cargar las áreas');
        console.error('Error loading areas:', error);
      }
    });
  }

  generateReport(): void {
    if (!this.selectedAreaId) {
      this.toastService.showError('Por favor seleccione un área');
      return;
    }

    this.loading = true;
    this.loadingService.show();

    const filters: ReportFilters = {
      areaId: this.selectedAreaId,
      fromDate: this.fromDate,
      toDate: this.toDate
    };

    // Generar reporte de indicadores
    this.reportService.getIndicatorSummariesByArea(this.selectedAreaId, this.fromDate, this.toDate).subscribe({
      next: (response) => {
        if (response.success) {
          this.indicatorSummaries = response.data;
          this.showIndicatorDetails = true;
          this.toastService.showSuccess('Reporte generado exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al generar el reporte');
        }
      },
      error: (error) => {
        this.toastService.showError('Error al generar el reporte');
        console.error('Error generating report:', error);
      },
      complete: () => {
        this.loading = false;
        this.loadingService.hide();
      }
    });

    // Generar resumen del área
    this.reportService.getAreaSummary(this.selectedAreaId, this.fromDate, this.toDate).subscribe({
      next: (response) => {
        if (response.success) {
          this.areaSummary = response.data;
          this.showAreaSummary = true;
        }
      },
      error: (error) => {
        console.error('Error loading area summary:', error);
      }
    });
  }

  exportToExcel(): void {
    if (!this.selectedAreaId) {
      this.toastService.showError('Por favor seleccione un área');
      return;
    }

    const filters: ReportFilters = {
      areaId: this.selectedAreaId,
      fromDate: this.fromDate,
      toDate: this.toDate
    };

    this.reportService.generateExcelReport(filters).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_${this.selectedAreaId}_${this.fromDate.toISOString().split('T')[0]}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Reporte exportado exitosamente');
      },
      error: (error) => {
        this.toastService.showError('Error al exportar el reporte');
        console.error('Error exporting report:', error);
      }
    });
  }

  exportToPdf(): void {
    if (!this.selectedAreaId) {
      this.toastService.showError('Por favor seleccione un área');
      return;
    }

    const filters: ReportFilters = {
      areaId: this.selectedAreaId,
      fromDate: this.fromDate,
      toDate: this.toDate
    };

    this.reportService.generatePdfReport(filters).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `reporte_${this.selectedAreaId}_${this.fromDate.toISOString().split('T')[0]}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Reporte exportado exitosamente');
      },
      error: (error) => {
        this.toastService.showError('Error al exportar el reporte');
        console.error('Error exporting report:', error);
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'excelente':
        return 'text-success';
      case 'bueno':
        return 'text-info';
      case 'regular':
        return 'text-warning';
      case 'crítico':
        return 'text-danger';
      default:
        return 'text-secondary';
    }
  }

  getPerformanceClass(percentage: number): string {
    if (percentage >= 90) return 'text-success';
    if (percentage >= 70) return 'text-info';
    if (percentage >= 50) return 'text-warning';
    return 'text-danger';
  }
}