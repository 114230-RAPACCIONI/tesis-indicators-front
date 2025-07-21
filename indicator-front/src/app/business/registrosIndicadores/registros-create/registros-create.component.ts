import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IndicatorService } from '../../../core/services/indicator.service';
import { UserService } from '../../../core/services/user.service';
import { IndicatorRecordsService } from '../../../core/services/indicator-records.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { UserDto } from '../../../core/models/user.model';
import { IndicatorRecordCreateDto } from '../../../core/models/indicatorRecord.model';
import { Router } from '@angular/router';
import { Location, NgClass } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { AuthorizationService } from '../../../core/services/authorization.service';

@Component({
  selector: 'app-registros-create',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass],
  templateUrl: './registros-create.component.html',
  styleUrl: './registros-create.component.css'
})
export class RegistrosCreateComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly userService = inject(UserService);
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);
  private readonly authorizationService = inject(AuthorizationService);

  indicators: IndicatorDto[] = [];
  users: UserDto[] = [];

  form: FormGroup = new FormGroup({
    indicatorId: new FormControl('', Validators.required),
    userId: new FormControl('', Validators.required),
    recordDate: new FormControl('', Validators.required),
    total: new FormControl('', [Validators.required, Validators.min(0)])
  });

  ngOnInit(): void {
    this.loadIndicators();
    this.loadUsers();
  }

  loadIndicators(): void {
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        // Filtrar indicadores por áreas autorizadas
        this.indicators = this.authorizationService.filterIndicatorsByUserAreas(response.data);
      },
      error: () => {
        this.toastService.error('Error al cargar los indicadores');
      }
    });
  }

  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (response: any) => {
        this.users = response.data;
      },
      error: () => {
        this.toastService.error('Error al cargar los usuarios');
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.loadingService.show('Creando registro...');
      const createData: IndicatorRecordCreateDto = {
        indicatorId: Number(this.form.value.indicatorId),
        userId: Number(this.form.value.userId),
        recordDate: this.form.value.recordDate,
        total: Number(this.form.value.total)
      };
      this.indicatorRecordsService.createIndicatorRecord(createData).subscribe({
        next: () => {
          this.loadingService.hide();
          this.toastService.success('Registro creado exitosamente');
          this.form.reset();
          setTimeout(() => {
            this.router.navigate(['/registro-indicador']);
          }, 1200);
        },
        error: (error) => {
          this.loadingService.hide();
          this.toastService.error(error.error?.message || 'Error al crear el registro');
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
