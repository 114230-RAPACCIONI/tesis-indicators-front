import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AreaService } from '../../../core/services/area.service';
import { Router } from '@angular/router';
import { Location, NgClass } from '@angular/common';
import { AreaDto } from '../../../core/models/area.model';
import { IndicatorService } from '../../../core/services/indicator.service';
import { IndicatorCreateDto } from '../../../core/models/indicator.model';
import { NgSelectComponent } from '@ng-select/ng-select';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';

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
  area: AreaDto | null = null;

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    description: new FormControl(''),
    // areaId ya no es editable
  });

  ngOnInit(): void {
    this.area = this.authorizationService.getPrimaryArea();
    if (!this.area) {
      this.toastService.error('No tienes un área asignada. Contacta al administrador.');
    }
  }

  loadAreas(): void {
    console.log('Cargando áreas para indicador...');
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
    if (this.form.valid && this.area) {
      this.loadingService.show('Creando indicador...');
      const createData: IndicatorCreateDto = {
        name: this.form.value.name,
        description: this.form.value.description,
        areaId: this.area.id
      };
      this.indicatorService.createIndicator(createData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Indicador creado exitosamente');
          this.form.reset();
          setTimeout(() => {
            this.router.navigate(['/indicadores']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al crear el Indicador');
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

  goBack(): void {
    this.location.back();
  }
}
