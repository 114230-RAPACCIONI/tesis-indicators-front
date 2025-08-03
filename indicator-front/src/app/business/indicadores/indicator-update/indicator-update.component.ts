import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {AreaDto} from '../../../core/models/area.model';
import {IndicatorService} from '../../../core/services/indicator.service';
import {IndicatorUpdateDto} from '../../../core/models/indicator.model';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';
import {AlertColor, IndicatorType, MeasurementFrequency} from '../../../core/models/enum.model';

@Component({
  selector: 'app-indicator-update',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './indicator-update.component.html',
  styleUrl: './indicator-update.component.css'
})
export class IndicatorUpdateComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly areaService = inject(AreaService);
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router)
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);

  areas: AreaDto[] = [];
  indicatorId: number = 0;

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

  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.indicatorId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.indicatorId) {
      this.loadIndicatorData(this.indicatorId);
    }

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

  private loadIndicatorData(indicatorId: number) {
    this.loadingService.show('Cargando indicador...');
    this.indicatorService.getIndicatorById(indicatorId).subscribe({
      next: (response) => {
        const indicator = response.data;
        this.form.patchValue({
          name: indicator.name,
          description: indicator.description,
          areaId: indicator.area.id,
          unit: indicator.unit,
          type: indicator.type,
          frequency: indicator.frequency,
          target: indicator.target,
          minLimit: indicator.minLimit,
          maxLimit: indicator.maxLimit,
          alertColor: indicator.alertColor,
          isActive: indicator.isActive,
          requiresJustification: indicator.requiresJustification,
          formula: indicator.formula
        });
        this.loadingService.hide();
      },
      error: (err) => {
        console.error('Error al cargar el indicador', err);
        this.toastService.error('Error al cargar el indicador. Verifica la conexión con el servidor.');
        this.loadingService.hide();
      }
    })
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

  onAreaChange(areaId: string): void {
    const areaIdNumber = parseInt(areaId, 10);
    // Aquí puedes agregar lógica adicional si es necesario cuando cambie el área
    console.log('Área seleccionada:', areaIdNumber);
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Actualizando indicador...');

      const updateData: IndicatorUpdateDto = {
        name: this.form.value.name,
        description: this.form.value.description,
        areaId: this.form.value.areaId,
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

      this.indicatorService.updateIndicator(this.indicatorId, updateData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Indicador actualizado exitosamente.', undefined, {
            delay: 3000,
            autoClose: true
          });
          console.log('Respuesta del actualizacion:', response);

          setTimeout(() => {
            this.router.navigate(['/indicadores']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al actualizar el indicador.', undefined, {
            delay: 5000,
            autoClose: true
          });
          console.error('Error de actualizacion:', error);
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
}
