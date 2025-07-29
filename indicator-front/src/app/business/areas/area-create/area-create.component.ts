import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AreaCreateDto } from '../../../core/models/area.model';
import { AreaService } from '../../../core/services/area.service';
import { Location, NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-area-create',
  imports: [
    ReactiveFormsModule,
    NgClass
  ],
  templateUrl: './area-create.component.html',
  styleUrl: './area-create.component.css'
})
export class AreaCreateComponent {

  private readonly areaService = inject(AreaService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  form: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    description: new FormControl(''),
  });

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Creando área...');

      const createData: AreaCreateDto = {
        name: this.form.value.name,
        description: this.form.value.description,
      };

      this.areaService.createArea(createData).subscribe({
        next: (response) => {
          this.loadingService.hide();
          this.toastService.success('Área creada exitosamente');
          this.form.reset();

          setTimeout(() => {
            this.router.navigate(['/areas']);
          }, 2000);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al crear el área');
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

  goBackOrDefault(defaultRoute: string = '/areas') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }
}
