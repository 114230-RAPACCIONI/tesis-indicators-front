import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, Router} from '@angular/router';
import {AreaUpdateDto} from '../../../core/models/area.model';
import {Location, NgClass} from '@angular/common';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-area-update',
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './area-update.component.html',
  styleUrl: './area-update.component.css'
})
export class AreaUpdateComponent implements OnInit {
  private readonly areaService = inject(AreaService);
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router)
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  areaId: number = 0;

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    description: new FormControl(''),
  });

  goBackOrDefault(defaultRoute: string = '/areas') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

  ngOnInit(): void {
    this.areaId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.areaId) {
      this.loadAreaData(this.areaId);
    }
  }

  private loadAreaData(areaId: number) {
    console.log('AreaUpdateComponent - Cargando área con ID:', areaId);

    this.areaService.getAreaById(areaId).subscribe({
      next: (response) => {
        console.log('AreaUpdateComponent - Respuesta exitosa:', response);
        const area = response.data;
        this.form.patchValue({
          name: area.name,
          description: area.description,
        });
      },
      error: (err) => {
        console.error('AreaUpdateComponent - Error al cargar área:', err);
        this.toastService.error('Error al cargar el área. Verifica la conexión con el servidor.');
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Actualizando área...');

      const updateData: AreaUpdateDto = {
        name: this.form.value.name,
        description: this.form.value.description,
      };

      this.areaService.updateArea(this.areaId, updateData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Área actualizada exitosamente.');

          setTimeout(() => {
            this.router.navigate(['/areas']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al actualizar el área.');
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
