import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AreaService } from '../../../core/services/area.service';
import { Router } from '@angular/router';
import { Location, NgClass } from '@angular/common';
import { AreaDto } from '../../../core/models/area.model';
import { IndicatorService } from '../../../core/services/indicator.service';
import { IndicatorCreateDto} from '../../../core/models/indicator.model';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import {AlertColor, IndicatorType, MeasurementFrequency} from '../../../core/models/enum.model';

@Component({
  selector: 'app-indicator-create',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgClass,
  ],
  templateUrl: './indicator-create.component.html',
  styleUrl: './indicator-create.component.css'
})
export class IndicatorCreateComponent implements OnInit {

  private readonly indicatorService = inject(IndicatorService);
  private readonly areaService = inject(AreaService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);

  areas: AreaDto[] = [];
  selectedArea: AreaDto | null = null;

  // Enums para los selectores
  indicatorTypes = Object.values(IndicatorType).filter(value => typeof value === 'string');
  measurementFrequencies = Object.values(MeasurementFrequency).filter(value => typeof value === 'string');
  alertColors = Object.values(AlertColor).filter(value => typeof value === 'string');

  // Mapeos para mostrar nombres en español
  indicatorTypeLabels: { [key: string]: string } = {
    [IndicatorType.Quantity]: 'Cantidad',
    [IndicatorType.Percentage]: 'Porcentaje',
    [IndicatorType.Time]: 'Tiempo',
    [IndicatorType.Rate]: 'Tasa',
    [IndicatorType.Index]: 'Índice'
  };

  measurementFrequencyLabels: { [key: string]: string } = {
    [MeasurementFrequency.Daily]: 'Diario',
    [MeasurementFrequency.Weekly]: 'Semanal',
    [MeasurementFrequency.Monthly]: 'Mensual',
    [MeasurementFrequency.Quarterly]: 'Trimestral',
    [MeasurementFrequency.Yearly]: 'Anual'
  };

  alertColorLabels: { [key: string]: string } = {
    [AlertColor.Green]: 'Verde',
    [AlertColor.Yellow]: 'Amarillo',
    [AlertColor.Orange]: 'Naranja',
    [AlertColor.Red]: 'Rojo'
  };

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4), Validators.maxLength(150)]),
    description: new FormControl('', [Validators.maxLength(500)]),
    areaId: new FormControl('', [Validators.required]),
    unit: new FormControl('', [Validators.maxLength(50)]),
    type: new FormControl('', [Validators.required]),
    frequency: new FormControl('', [Validators.required]),
    target: new FormControl('', [Validators.required, Validators.min(0.01)]),
    minLimit: new FormControl('', [Validators.required, Validators.min(0)]),
    maxLimit: new FormControl('', [Validators.required, Validators.min(0)]),
    alertColor: new FormControl('', [Validators.required]),
    isActive: new FormControl(true),
    requiresJustification: new FormControl(false),
    formula: new FormControl('', [Validators.maxLength(1000)])
  });

  ngOnInit(): void {
    this.loadUserAreas();

    // Suscribirse a cambios en el área seleccionada
    this.form.get('areaId')?.valueChanges.subscribe(areaId => {
      if (areaId) {
        this.onAreaChange(areaId.toString());
      }
    });

    // Validación cruzada para límites
    this.form.get('minLimit')?.valueChanges.subscribe(() => this.validateLimits());
    this.form.get('maxLimit')?.valueChanges.subscribe(() => this.validateLimits());
  }

  validateLimits(): void {
    const minLimit = this.form.get('minLimit')?.value;
    const maxLimit = this.form.get('maxLimit')?.value;

    if (minLimit && maxLimit && minLimit >= maxLimit) {
      this.form.get('maxLimit')?.setErrors({ invalidLimits: true });
    } else {
      this.form.get('maxLimit')?.setErrors(null);
    }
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

        // Si solo tiene una área, seleccionarla automáticamente
        if (this.areas.length === 1) {
          this.selectedArea = this.areas[0];
          this.form.patchValue({ areaId: this.areas[0].id });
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

  onAreaChange(areaId: string): void {
    const areaIdNumber = parseInt(areaId, 10);
    this.selectedArea = this.areas.find(area => area.id === areaIdNumber) || null;
  }

  onSubmit(): void {
    if (this.form.valid && this.selectedArea) {
      this.loadingService.show('Creando indicador...');
      const createData: IndicatorCreateDto = {
        name: this.form.value.name,
        description: this.form.value.description,
        areaId: this.selectedArea.id,
        unit: this.form.value.unit || undefined,
        type: this.form.value.type,
        frequency: this.form.value.frequency,
        target: parseFloat(this.form.value.target),
        minLimit: parseFloat(this.form.value.minLimit),
        maxLimit: parseFloat(this.form.value.maxLimit),
        alertColor: this.form.value.alertColor,
        isActive: this.form.value.isActive,
        requiresJustification: this.form.value.requiresJustification,
        formula: this.form.value.formula || undefined
      };

      console.log('Datos a enviar:', createData);
      console.log('Form values:', this.form.value);
      console.log('Type value:', this.form.value.type, typeof this.form.value.type);
      console.log('Frequency value:', this.form.value.frequency, typeof this.form.value.frequency);
      console.log('AlertColor value:', this.form.value.alertColor, typeof this.form.value.alertColor);

      this.indicatorService.createIndicator(createData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Indicador creado exitosamente', undefined, {
            delay: 3000,
            autoClose: true
          });
          this.form.reset();
          setTimeout(() => {
            this.router.navigate(['/indicadores']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          console.error('Error completo:', error);
          console.error('Error response:', error.error);
          console.error('Error details:', error.error?.errors);
          this.toastService.error(error.error?.message || 'Error al crear el Indicador', undefined, {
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
    this.router.navigate(['/indicadores']);
  }
}
