import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {IndicatorService} from '../../../core/services/indicator.service';
import {AreaDto} from '../../../core/models/area.model';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import {AlertColor, IndicatorType, MeasurementFrequency} from '../../../core/models/enum.model';

@Component({
  selector: 'app-indicator-detail',
  imports: [
    ReactiveFormsModule,
    NgClass,
    RouterLink
  ],
  templateUrl: './indicator-detail.component.html',
  styleUrl: './indicator-detail.component.css'
})
export class IndicatorDetailComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly route = inject(ActivatedRoute)
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  indicatorId: number = 0;
  indicator: IndicatorDto | null = null;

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

  goBack(): void {
    this.location.back();
  }

  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
    description: new FormControl(''),
    area: new FormControl('', Validators.required),
    unit: new FormControl(''),
    type: new FormControl(''),
    frequency: new FormControl(''),
    target: new FormControl(''),
    minLimit: new FormControl(''),
    maxLimit: new FormControl(''),
    alertColor: new FormControl(''),
    isActive: new FormControl(''),
    requiresJustification: new FormControl(''),
    formula: new FormControl('')
  });

  ngOnInit(): void {
    this.indicatorId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.indicatorId) {
      this.loadIndicatorData(this.indicatorId);
    }
  }

  private loadIndicatorData(indicatorId: number) {
    this.loadingService.show('Cargando indicador...');
    this.indicatorService.getIndicatorById(indicatorId).subscribe({
      next: (response) => {
        this.indicator = response.data;
        this.form.patchValue({
          name: this.indicator.name,
          description: this.indicator.description,
          area: this.indicator.area.name,
          unit: this.indicator.unit || 'No especificada',
          type: this.indicatorTypeLabels[this.indicator.type] || this.indicator.type,
          frequency: this.measurementFrequencyLabels[this.indicator.frequency] || this.indicator.frequency,
          target: this.indicator.target,
          minLimit: this.indicator.minLimit,
          maxLimit: this.indicator.maxLimit,
          alertColor: this.alertColorLabels[this.indicator.alertColor] || this.indicator.alertColor,
          isActive: this.indicator.isActive ? 'Activo' : 'Inactivo',
          requiresJustification: this.indicator.requiresJustification ? 'Sí' : 'No',
          formula: this.indicator.formula || 'No especificada'
        });
        this.form.disable();
        this.loadingService.hide();
      },
      error: (err) => {
        this.loadingService.hide();
        console.error('Error al cargar el indicador', err);
        this.toastService.error('Error al cargar el indicador. Verifica la conexión con el servidor.');
      }
    });
  }
}
