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
  filteredIndicators: IndicatorDto[] = [];
  selectedArea: AreaDto | null = null;
  selectedIndicator: IndicatorDto | null = null;

  // Propiedades para validación de límites
  isValueWithinLimits: boolean = true;
  limitMessage: string = '';
  limitMessageType: 'success' | 'warning' | 'danger' = 'success';

  form: FormGroup = new FormGroup({
    areaId: new FormControl('', [Validators.required]),
    indicatorId: new FormControl('', [Validators.required]),
    total: new FormControl('', [Validators.required, Validators.min(0)]),
    recordDate: new FormControl('', [Validators.required]),
    recordTime: new FormControl(''),
    justification: new FormControl('', [Validators.maxLength(500)]),
    observations: new FormControl('', [Validators.maxLength(1000)]),
    isActive: new FormControl(true)
  });

  ngOnInit(): void {
    this.loadUserAreas();
    this.loadIndicators();

    // Suscribirse a cambios en el área seleccionada
    this.form.get('areaId')?.valueChanges.subscribe(areaId => {
      if (areaId) {
        this.onAreaChange(areaId.toString());
      }
    });

    // Suscribirse a cambios en el indicador seleccionado
    this.form.get('indicatorId')?.valueChanges.subscribe(indicatorId => {
      if (indicatorId) {
        this.onIndicatorChange(indicatorId.toString());
      }
    });

    // Suscribirse a cambios en el valor para validar límites
    this.form.get('total')?.valueChanges.subscribe(value => {
      if (value && this.selectedIndicator) {
        this.validateValueLimits(parseFloat(value));
      }
    });

    // Establecer fecha y hora actual por defecto
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0];
    this.form.patchValue({ 
      recordDate: today,
      recordTime: currentTime
    });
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

  onAreaChange(areaId: string): void {
    const areaIdNumber = parseInt(areaId, 10);
    this.selectedArea = this.areas.find(area => area.id === areaIdNumber) || null;
    
    // Filtrar indicadores por área
    if (this.selectedArea) {
      this.filteredIndicators = this.indicators.filter(indicator => 
        indicator.area?.id === this.selectedArea?.id
      );
    } else {
      this.filteredIndicators = this.indicators;
    }

    // Resetear indicador seleccionado si no pertenece al área
    if (this.selectedIndicator && this.selectedArea) {
      const indicatorInArea = this.filteredIndicators.find(i => i.id === this.selectedIndicator?.id);
      if (!indicatorInArea) {
        this.selectedIndicator = null;
        this.form.patchValue({ indicatorId: '' });
      }
    }
  }

  onIndicatorChange(indicatorId: string): void {
    const indicatorIdNumber = parseInt(indicatorId, 10);
    this.selectedIndicator = this.indicators.find(indicator => indicator.id === indicatorIdNumber) || null;
    
    // Validar límites si hay un valor
    const currentValue = this.form.get('total')?.value;
    if (currentValue && this.selectedIndicator) {
      this.validateValueLimits(parseFloat(currentValue));
    }
  }

  validateValueLimits(value: number): void {
    if (!this.selectedIndicator) return;

    const minLimit = this.selectedIndicator.minLimit;
    const maxLimit = this.selectedIndicator.maxLimit;
    const target = this.selectedIndicator.target;

    if (value < minLimit) {
      this.isValueWithinLimits = false;
      this.limitMessage = `El valor está por debajo del límite mínimo (${minLimit})`;
      this.limitMessageType = 'danger';
    } else if (value > maxLimit) {
      this.isValueWithinLimits = false;
      this.limitMessage = `El valor está por encima del límite máximo (${maxLimit})`;
      this.limitMessageType = 'danger';
    } else if (value === target) {
      this.isValueWithinLimits = true;
      this.limitMessage = '¡Excelente! El valor coincide exactamente con el objetivo';
      this.limitMessageType = 'success';
    } else if (Math.abs(value - target) <= (maxLimit - minLimit) * 0.1) {
      this.isValueWithinLimits = true;
      this.limitMessage = 'El valor está muy cerca del objetivo';
      this.limitMessageType = 'success';
    } else {
      this.isValueWithinLimits = true;
      this.limitMessage = 'El valor está dentro de los límites aceptables';
      this.limitMessageType = 'warning';
    }
  }

  onSubmit(): void {
    if (this.form.valid && this.selectedIndicator) {
      const currentUser = this.authorizationService.getCurrentUser();
      if (!currentUser?.id) {
        this.toastService.error('No se pudo obtener la información del usuario actual');
        return;
      }

      // Combinar fecha y hora
      const recordDate = this.form.value.recordDate;
      const recordTime = this.form.value.recordTime || '00:00:00';
      const fullDateTime = `${recordDate}T${recordTime}`;

      this.loadingService.show('Creando registro...');
      const createData: IndicatorRecordCreateDto = {
        indicatorId: this.selectedIndicator.id!,
        userId: currentUser.id,
        total: parseFloat(this.form.value.total),
        recordDate: fullDateTime
      };

      this.indicatorRecordsService.createIndicatorRecord(createData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Registro creado exitosamente', undefined, {
            delay: 3000,
            autoClose: true
          });
          this.form.reset();
          // Establecer fecha y hora actual por defecto
          const now = new Date();
          const today = now.toISOString().split('T')[0];
          const currentTime = now.toTimeString().split(' ')[0];
          this.form.patchValue({ 
            recordDate: today,
            recordTime: currentTime,
            isActive: true
          });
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
