import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AreaService } from '../../../core/services/area.service';
import { Router } from '@angular/router';
import { Location, NgClass } from '@angular/common';
import { AreaDto } from '../../../core/models/area.model';
import { IndicatorRecordsService } from '../../../core/services/indicator-records.service';
import { IndicatorRecordCreateDto } from '../../../core/models/indicatorRecord.model';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import { IndicatorService } from '../../../core/services/indicator.service';
import { IndicatorDto } from '../../../core/models/indicator.model';

@Component({
  selector: 'app-registros-create',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgClass,
  ],
  templateUrl: './registros-create.component.html',
  styleUrl: './registros-create.component.css'
})
export class RegistrosCreateComponent implements OnInit {

  private readonly indicatorRecordsService = inject(IndicatorRecordsService);
  private readonly indicatorService = inject(IndicatorService);
  private readonly areaService = inject(AreaService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);

  areas: AreaDto[] = [];
  indicators: IndicatorDto[] = [];
  selectedArea: AreaDto | null = null;
  selectedIndicator: IndicatorDto | null = null;

  form: FormGroup = new FormGroup({
    indicatorId: new FormControl('', [Validators.required]),
    total: new FormControl('', [Validators.required, Validators.min(0)]),
    recordDate: new FormControl('', [Validators.required])
  });

  ngOnInit(): void {
    this.loadUserAreas();
    this.loadIndicators();

    // Suscribirse a cambios en el indicador seleccionado
    this.form.get('indicatorId')?.valueChanges.subscribe(indicatorId => {
      if (indicatorId) {
        this.onIndicatorChange(indicatorId.toString());
      }
    });

    // Establecer fecha actual por defecto
    const today = new Date().toISOString().split('T')[0];
    this.form.patchValue({ recordDate: today });
  }

  loadUserAreas(): void {
    this.loadingService.show('Cargando áreas disponibles...');

    // Obtener las áreas disponibles para el usuario desde el servidor
    this.areaService.getUserAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data || response.Data || [];

        if (this.areas.length === 0) {
          this.toastService.error('No tienes áreas asignadas. Contacta al administrador.');
          this.loadingService.hide();
          return;
        }

        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar áreas:', error);
        this.toastService.error('Error al cargar las áreas disponibles');
        this.loadingService.hide();
      }
    });
  }

  loadIndicators(): void {
    this.loadingService.show('Cargando indicadores disponibles...');

    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.indicators = response.data || [];

        if (this.indicators.length === 0) {
          this.toastService.error('No hay indicadores disponibles.');
          this.loadingService.hide();
          return;
        }

        this.loadingService.hide();
      },
      error: (error: any) => {
        console.error('Error al cargar indicadores:', error);
        this.toastService.error('Error al cargar los indicadores disponibles');
        this.loadingService.hide();
      }
    });
  }

  onIndicatorChange(indicatorId: string): void {
    const indicatorIdNumber = parseInt(indicatorId, 10);
    this.selectedIndicator = this.indicators.find(indicator => indicator.id === indicatorIdNumber) || null;
  }

  onSubmit(): void {
    if (this.form.valid && this.selectedIndicator) {
      const currentUser = this.authorizationService.getCurrentUser();
      if (!currentUser?.id) {
        this.toastService.error('No se pudo obtener la información del usuario actual');
        return;
      }

      this.loadingService.show('Creando registro...');
      const createData: IndicatorRecordCreateDto = {
        indicatorId: this.selectedIndicator.id!,
        userId: currentUser.id,
        total: parseFloat(this.form.value.total),
        recordDate: this.form.value.recordDate
      };

      console.log('Datos a enviar:', createData);
      console.log('Form values:', this.form.value);

      this.indicatorRecordsService.createIndicatorRecord(createData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Registro creado exitosamente', undefined, {
            delay: 3000,
            autoClose: true
          });
          this.form.reset();
          // Establecer fecha actual por defecto
          const today = new Date().toISOString().split('T')[0];
          this.form.patchValue({ recordDate: today });
          setTimeout(() => {
            this.router.navigate(['/registros']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          console.error('Error completo:', error);
          console.error('Error response:', error.error);
          console.error('Error details:', error.error?.errors);
          this.toastService.error(error.error?.message || 'Error al crear el registro', undefined, {
            delay: 5000,
            autoClose: true
          });
        }
      });
    } else {
      this.markFormGroupTouched(this.form);
      this.toastService.error('Por favor, complete todos los campos requeridos', undefined, {
        delay: 4000,
        autoClose: true
      });
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  goBackOrDefault(): void {
    this.router.navigate(['/registro-indicador']);
  }
}
