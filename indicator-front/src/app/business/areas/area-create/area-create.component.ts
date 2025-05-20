import {Component, inject} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {AreaCreateDto} from '../../../core/models/area.model';
import {AreaService} from '../../../core/services/area.service';
import {Location, NgClass} from '@angular/common';
import {Router} from '@angular/router';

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
  private location = inject(Location);


  isLoading = false;
  errorMessage = '';
  successMessage = '';

  createForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    description: new FormControl(''),
  });

  onSubmit(): void {
    if (this.createForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const createData: AreaCreateDto = {
        name: this.createForm.value.name,
        description: this.createForm.value.description,
      };

      this.areaService.createArea(createData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Área creado exitosamente.';
          this.createForm.reset();

          console.log('Respuesta del registro:', response);

          setTimeout(() => {
            this.router.navigate(['/areas']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al crear el área.';
          console.error('Error de registro:', error);
        }
      });
    } else {
      this.markFormGroupTouched(this.createForm);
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
