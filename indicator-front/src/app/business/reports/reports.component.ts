import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReportService, IndicatorSummaryDto, AreaSummaryDto, ReportFilters, StructuredAreaReportDto, CriticalIndicatorsReportDto, ExecutiveMonthlyReportDto } from '../../core/services/report.service';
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
  structuredReport: StructuredAreaReportDto | null = null;
  criticalIndicatorsReport: CriticalIndicatorsReportDto | null = null;
  executiveMonthlyReport: ExecutiveMonthlyReportDto | null = null;
  loading = false;
  showAreaSummary = false;
  showIndicatorDetails = false;
  showCriticalIndicators = false;
  showExecutiveMonthlyReport = false;
  useStructuredReport = true; // Usar reporte estructurado por defecto
  criticalThreshold: number | null = null;
  selectedYear: number = new Date().getFullYear();
  selectedMonth: number = new Date().getMonth() + 1;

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
    this.structuredReport = null;
    this.indicatorSummaries = [];
    this.areaSummary = null;

    if (this.useStructuredReport) {
      // Usar reporte estructurado completo
      this.reportService.getStructuredAreaReport(this.selectedAreaId, this.fromDate, this.toDate).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.structuredReport = response.data;
            this.indicatorSummaries = response.data.indicatorSummaries;
            this.showIndicatorDetails = true;
            this.showAreaSummary = true;
            this.toastService.showSuccess('Reporte estructurado generado exitosamente');
          } else {
            this.toastService.showError(response.message || 'Error al generar el reporte');
          }
        },
        error: (error) => {
          this.toastService.showError('Error al generar el reporte estructurado');
          console.error('Error generating structured report:', error);
        },
        complete: () => {
          this.loading = false;
        }
      });
    } else {
      // Usar métodos separados (compatibilidad con código anterior)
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
  }

        exportToExcel(): void {
        if (!this.selectedAreaId) {
          this.toastService.showError('Por favor seleccione un área');
          return;
        }

        this.loading = true;
        this.reportService.generateExcelReport(this.selectedAreaId, this.fromDate, this.toDate).subscribe({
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
          },
          complete: () => {
            this.loading = false;
          }
        });
      }

      exportToPdf(): void {
        if (!this.selectedAreaId) {
          this.toastService.showError('Por favor seleccione un área');
          return;
        }

        this.loading = true;
        this.reportService.generatePdfReport(this.selectedAreaId, this.fromDate, this.toDate).subscribe({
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
          },
          complete: () => {
            this.loading = false;
          }
        });
      }

      exportExecutiveMonthlyReportToPdf(): void {
        this.loading = true;
        this.reportService.exportExecutiveMonthlyReportToPdf(this.selectedYear, this.selectedMonth).subscribe({
          next: (blob) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `reporte_ejecutivo_${this.selectedYear}_${this.selectedMonth.toString().padStart(2, '0')}.pdf`;
            a.click();
            window.URL.revokeObjectURL(url);
            this.toastService.showSuccess('Reporte ejecutivo exportado exitosamente');
          },
          error: (error) => {
            this.toastService.showError('Error al exportar el reporte ejecutivo');
            console.error('Error exporting executive report:', error);
          },
          complete: () => {
            this.loading = false;
          }
        });
      }

      exportCriticalIndicatorsToExcel(): void {
        this.loading = true;
        const areaId = this.selectedAreaId;
        this.reportService.exportCriticalIndicatorsToExcel(areaId, this.fromDate, this.toDate, this.criticalThreshold || undefined).subscribe({
          next: (blob) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const fileName = areaId 
              ? `indicadores_criticos_area_${areaId}_${this.fromDate.toISOString().split('T')[0]}.xlsx`
              : `indicadores_criticos_${this.fromDate.toISOString().split('T')[0]}.xlsx`;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
            this.toastService.showSuccess('Reporte de indicadores críticos exportado exitosamente');
          },
          error: (error) => {
            this.toastService.showError('Error al exportar el reporte de indicadores críticos');
            console.error('Error exporting critical indicators:', error);
          },
          complete: () => {
            this.loading = false;
          }
        });
      }

      exportCriticalIndicatorsToPdf(): void {
        this.loading = true;
        const areaId = this.selectedAreaId;
        this.reportService.exportCriticalIndicatorsToPdf(areaId, this.fromDate, this.toDate, this.criticalThreshold || undefined).subscribe({
          next: (blob) => {
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const fileName = areaId 
              ? `indicadores_criticos_area_${areaId}_${this.fromDate.toISOString().split('T')[0]}.pdf`
              : `indicadores_criticos_${this.fromDate.toISOString().split('T')[0]}.pdf`;
            a.download = fileName;
            a.click();
            window.URL.revokeObjectURL(url);
            this.toastService.showSuccess('Reporte de indicadores críticos exportado exitosamente');
          },
          error: (error) => {
            this.toastService.showError('Error al exportar el reporte de indicadores críticos');
            console.error('Error exporting critical indicators:', error);
          },
          complete: () => {
            this.loading = false;
          }
        });
      }

  getPerformanceClass(averageValue: number): string {
    if (averageValue >= 90) return 'text-success';
    if (averageValue >= 70) return 'text-info';
    if (averageValue >= 50) return 'text-warning';
    return 'text-danger';
  }

  formatValue(value: number): string {
    return value.toFixed(2);
  }

  getPerformanceStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'excellent':
        return 'bg-success text-white';
      case 'good':
        return 'bg-info text-white';
      case 'fair':
        return 'bg-warning text-white';
      case 'poor':
        return 'bg-danger text-white';
      default:
        return 'bg-secondary text-white';
    }
  }

  getDeviationClass(status: string): string {
    switch (status) {
      case 'Above':
        return 'bg-danger';
      case 'Below':
        return 'bg-warning';
      case 'Within':
        return 'bg-success';
      default:
        return 'bg-secondary';
    }
  }

  getSeverityClass(severity: string): string {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'bg-danger';
      case 'high':
        return 'bg-warning';
      case 'medium':
        return 'bg-info';
      case 'low':
        return 'bg-secondary';
      default:
        return 'bg-secondary';
    }
  }

  getTrendClass(trend: string): string {
    switch (trend?.toLowerCase()) {
      case 'improving':
        return 'bg-success';
      case 'degrading':
        return 'bg-danger';
      case 'stable':
        return 'bg-info';
      default:
        return 'bg-secondary';
    }
  }

  getTrendIcon(trend: string): string {
    switch (trend?.toLowerCase()) {
      case 'improving':
        return 'bi bi-arrow-down';
      case 'degrading':
        return 'bi bi-arrow-up';
      case 'stable':
        return 'bi bi-dash';
      default:
        return 'bi bi-question';
    }
  }

  generateCriticalIndicatorsReport(): void {
    this.loading = true;
    this.criticalIndicatorsReport = null;
    this.showCriticalIndicators = false;

    const areaId = this.selectedAreaId;

    this.reportService.getCriticalIndicatorsReport(areaId, this.fromDate, this.toDate, this.criticalThreshold || undefined).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.criticalIndicatorsReport = response.data;
          this.showCriticalIndicators = true;
          this.toastService.showSuccess('Reporte de indicadores críticos generado exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al generar el reporte de indicadores críticos');
        }
      },
      error: (error) => {
        this.toastService.showError('Error al generar el reporte de indicadores críticos');
        console.error('Error generating critical indicators report:', error);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  generateExecutiveMonthlyReport(): void {
    this.loading = true;
    this.executiveMonthlyReport = null;
    this.showExecutiveMonthlyReport = false;

    this.reportService.getExecutiveMonthlyReport(this.selectedYear, this.selectedMonth).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.executiveMonthlyReport = response.data;
          this.showExecutiveMonthlyReport = true;
          this.toastService.showSuccess('Reporte ejecutivo mensual generado exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al generar el reporte ejecutivo mensual');
        }
      },
      error: (error) => {
        this.toastService.showError('Error al generar el reporte ejecutivo mensual');
        console.error('Error generating executive monthly report:', error);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  getMonths(): number[] {
    return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  }

  getMonthName(month: number): string {
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return months[month - 1] || '';
  }

  getMaxYear(): number {
    return new Date().getFullYear() + 1;
  }
}