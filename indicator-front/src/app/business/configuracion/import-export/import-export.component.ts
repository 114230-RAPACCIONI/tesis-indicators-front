import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, FormBuilder } from '@angular/forms';
import { ImportExportService, ExportOptions, ImportOptions, ImportResult } from '../../../core/services/import-export.service';
import { AreaService } from '../../../core/services/area.service';
import { IndicatorService } from '../../../core/services/indicator.service';
import { LoadingService } from '../../../core/services/loading.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-import-export',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './import-export.component.html',
  styleUrls: ['./import-export.component.css']
})
export class ImportExportComponent implements OnInit {
  private importExportService = inject(ImportExportService);
  private areaService = inject(AreaService);
  private indicatorService = inject(IndicatorService);
  private loadingService = inject(LoadingService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  // Tabs
  activeTab: 'export' | 'import' = 'export';

  // Formulario de exportación
  exportForm: FormGroup;
  areas: any[] = [];
  indicators: any[] = [];

  // Formulario de importación
  importForm: FormGroup;
  selectedFile: File | null = null;
  fileContent: any = null;
  importResult: ImportResult | null = null;
  showImportResult = false;

  // Vista previa de exportación
  exportPreview: any = null;

  constructor() {
    // Formulario de exportación
    this.exportForm = this.fb.group({
      includeAreas: [true],
      includeIndicators: [true],
      includeIndicatorRecords: [true],
      includeUsers: [false],
      includeRoles: [false],
      includePermissions: [false],
      includeAlerts: [false],
      recordsFromDate: [''],
      recordsToDate: [''],
      areaId: [''],
      indicatorId: ['']
    });

    // Formulario de importación
    this.importForm = this.fb.group({
      importAreas: [true],
      importIndicators: [true],
      importIndicatorRecords: [true],
      importUsers: [false],
      importRoles: [false],
      importPermissions: [false],
      importAlerts: [false],
      skipExistingAreas: [true],
      skipExistingIndicators: [true],
      skipExistingRecords: [false],
      updateExistingAreas: [false],
      updateExistingIndicators: [false]
    });
  }

  ngOnInit(): void {
    this.loadAreas();
    this.loadIndicators();
  }

  loadAreas(): void {
    this.areaService.getAllAreas().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.areas = response.data;
        }
      },
      error: (error: any) => {
        console.error('Error al cargar áreas:', error);
      }
    });
  }

  loadIndicators(): void {
    this.indicatorService.getIndicators().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.indicators = response.data;
        }
      },
      error: (error: any) => {
        console.error('Error al cargar indicadores:', error);
      }
    });
  }

  // ========== EXPORTACIÓN ==========
  
  previewExport(): void {
    const options = this.buildExportOptions();
    this.loadingService.show('Generando vista previa...');

    this.importExportService.exportData(options).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.exportPreview = response.data;
          this.toastService.showSuccess('Vista previa generada exitosamente');
        } else {
          this.toastService.showError(response.message || 'Error al generar vista previa');
        }
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.showError('Error al generar vista previa');
        console.error('Error:', error);
        this.loadingService.hide();
      }
    });
  }

  exportData(): void {
    const options = this.buildExportOptions();
    this.loadingService.show('Exportando datos...');

    this.importExportService.exportDataAsFile(options).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const fileName = `export_${new Date().toISOString().split('T')[0]}.json`;
        a.download = fileName;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastService.showSuccess('Datos exportados exitosamente');
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.showError('Error al exportar datos');
        console.error('Error:', error);
        this.loadingService.hide();
      }
    });
  }

  private buildExportOptions(): ExportOptions {
    const formValue = this.exportForm.value;
    return {
      includeAreas: formValue.includeAreas,
      includeIndicators: formValue.includeIndicators,
      includeIndicatorRecords: formValue.includeIndicatorRecords,
      includeUsers: formValue.includeUsers,
      includeRoles: formValue.includeRoles,
      includePermissions: formValue.includePermissions,
      includeAlerts: formValue.includeAlerts,
      recordsFromDate: formValue.recordsFromDate || undefined,
      recordsToDate: formValue.recordsToDate || undefined,
      areaId: formValue.areaId ? parseInt(formValue.areaId) : undefined,
      indicatorId: formValue.indicatorId ? parseInt(formValue.indicatorId) : undefined
    };
  }

  // ========== IMPORTACIÓN ==========

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
        this.toastService.showError('Por favor seleccione un archivo JSON válido');
        return;
      }

      this.selectedFile = file;
      const reader = new FileReader();

      reader.onload = (e: any) => {
        try {
          this.fileContent = JSON.parse(e.target.result);
          this.toastService.showSuccess('Archivo JSON cargado exitosamente');
        } catch (error) {
          this.toastService.showError('Error al leer el archivo JSON. Verifique que el formato sea válido');
          this.selectedFile = null;
          this.fileContent = null;
        }
      };

      reader.readAsText(file);
    }
  }

  removeFile(): void {
    this.selectedFile = null;
    this.fileContent = null;
    this.importResult = null;
    this.showImportResult = false;
  }

  importData(): void {
    if (!this.fileContent) {
      this.toastService.showError('Por favor seleccione un archivo JSON para importar');
      return;
    }

    const options = this.buildImportOptions();
    const importData = {
      options: options,
      data: this.fileContent.data || this.fileContent
    };

    this.loadingService.show('Importando datos...');

    this.importExportService.importData(importData).subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.importResult = response.data;
          this.showImportResult = true;
          
          if (response.data.success) {
            this.toastService.showSuccess('Datos importados exitosamente');
          } else {
            this.toastService.showError('Importación completada con advertencias');
          }
        } else {
          this.toastService.showError(response.message || 'Error al importar datos');
        }
        this.loadingService.hide();
      },
      error: (error: any) => {
        this.toastService.showError('Error al importar datos');
        console.error('Error:', error);
        this.loadingService.hide();
      }
    });
  }

  private buildImportOptions(): ImportOptions {
    const formValue = this.importForm.value;
    return {
      importAreas: formValue.importAreas,
      importIndicators: formValue.importIndicators,
      importIndicatorRecords: formValue.importIndicatorRecords,
      importUsers: formValue.importUsers,
      importRoles: formValue.importRoles,
      importPermissions: formValue.importPermissions,
      importAlerts: formValue.importAlerts,
      skipExistingAreas: formValue.skipExistingAreas,
      skipExistingIndicators: formValue.skipExistingIndicators,
      skipExistingRecords: formValue.skipExistingRecords,
      updateExistingAreas: formValue.updateExistingAreas,
      updateExistingIndicators: formValue.updateExistingIndicators
    };
  }

  switchTab(tab: 'export' | 'import'): void {
    this.activeTab = tab;
    this.exportPreview = null;
    this.showImportResult = false;
  }

  getTotalExported(): number {
    if (!this.exportPreview?.data) return 0;
    const data = this.exportPreview.data;
    return (data.areas?.length || 0) +
           (data.indicators?.length || 0) +
           (data.indicatorRecords?.length || 0) +
           (data.users?.length || 0) +
           (data.roles?.length || 0) +
           (data.permissions?.length || 0) +
           (data.alerts?.length || 0);
  }
}

