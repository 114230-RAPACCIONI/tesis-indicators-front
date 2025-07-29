import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, Router} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {AreaDto, AreaUpdateDto} from '../../../core/models/area.model';
import {IndicatorService} from '../../../core/services/indicator.service';
import {IndicatorUpdateDto} from '../../../core/models/indicator.model';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import {NgSelectComponent} from '@ng-select/ng-select';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-indicator-update',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgClass,
    NgSelectModule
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

  areas: AreaDto[] = [];
  indicatorId: number = 0;

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    description: new FormControl(''),
    areaId: new FormControl('', [Validators.required]),
  });

  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.indicatorId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.indicatorId) {
      this.loadIndicatorData(this.indicatorId);
    }

    this.loadAreas();
  }

  private loadIndicatorData(indicatorId: number) {
    this.indicatorService.getIndicatorById(indicatorId).subscribe({
      next: (response) => {
        const area = response.data;
        this.form.patchValue({
          name: area.name,
          description: area.description,
        });
      },
      error: (err) => {
        console.error('Error al cargar el indicador', err);
        this.toastService.error('Error al cargar el indicador. Verifica la conexión con el servidor.');
      }
    })
  }

  loadAreas(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar las áreas');
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Actualizando indicador...');

      const updateData: IndicatorUpdateDto = {
        name: this.form.value.name,
        description: this.form.value.description,
        areaId: this.form.value.areaId,
      };

      this.indicatorService.updateIndicator(this.indicatorId, updateData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Indicador actualizado exitosamente.');
          console.log('Respuesta del actualizacion:', response);

          setTimeout(() => {
            this.router.navigate(['/indicadores']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al actualizar el indicador.');
          console.error('Error de actualizacion:', error);
        }
      });
    } else {
      this.markFormGroupTouched(this.form);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}
