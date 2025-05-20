import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, Router} from '@angular/router';
import {AreaUpdateDto} from '../../../core/models/area.model';
import {Location, NgClass} from '@angular/common';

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

  isLoading = false;
  errorMessage = '';
  successMessage = '';
  areaId: number = 0;

  updateForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    description: new FormControl(''),
  });
  goBack(): void {
    this.location.back();
  }

  ngOnInit(): void {
    this.areaId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.areaId) {
      this.loadAreaData(this.areaId);
    }
  }

  private loadAreaData(areaId: number) {
    this.areaService.getAreaById(areaId).subscribe({
      next: (response) => {
        const area = response.data;
        this.updateForm.patchValue({
          name: area.name,
          description: area.description,
        });
      },
      error: (err) => {
        console.error('Error al cargar el area', err);
      }
    })

  }
  onSubmit(): void {
    if (this.updateForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const updateData: AreaUpdateDto = {
        name: this.updateForm.value.name,
        description: this.updateForm.value.description,
      };

      this.areaService.updateArea(this.areaId, updateData).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = 'Area actualizada exitosamente.';
          console.log('Respuesta del actualizacion:', response);

          setTimeout(() => {
            this.router.navigate(['/areas']);
          }, 2000);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.error?.message || 'Error al actualizar el area.';
          console.error('Error de actualizacion:', error);
        }
      });
    } else {
      this.markFormGroupTouched(this.updateForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

}
