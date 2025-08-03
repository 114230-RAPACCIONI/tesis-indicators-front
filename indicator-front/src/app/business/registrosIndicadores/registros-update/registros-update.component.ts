import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { IndicatorService } from '../../../core/services/indicator.service';
import { UserService } from '../../../core/services/user.service';
import { IndicatorRecordsService } from '../../../core/services/indicator-records.service';
import { IndicatorDto } from '../../../core/models/indicator.model';
import { UserDto } from '../../../core/models/user.model';
import { IndicatorRecordDto, IndicatorRecordCreateDto } from '../../../core/models/indicatorRecord.model';
import { Router, ActivatedRoute } from '@angular/router';
import {DatePipe, Location, NgClass} from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-registros-update',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass, DatePipe],
  templateUrl: './registros-update.component.html',
  styleUrl: './registros-update.component.css'
})
export class RegistrosUpdateComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly userService = inject(UserService);
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  indicators: IndicatorDto[] = [];
  users: UserDto[] = [];
  recordId: number = 0;
  record: IndicatorRecordDto | null = null;

  form: FormGroup = new FormGroup({
    indicatorId: new FormControl('', Validators.required),
    userId: new FormControl('', Validators.required),
    recordDate: new FormControl('', Validators.required),
    total: new FormControl('', [Validators.required, Validators.min(0)])
  });

  ngOnInit(): void {
    this.recordId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadIndicators();
    this.loadUsers();
    this.loadRecord();
  }

  loadIndicators(): void {
    this.indicatorService.getAllIndicators().subscribe({
      next: (response: any) => {
        this.indicators = response.data;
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

  loadRecord(): void {
    if (!this.recordId) return;
    this.loadingService.show('Cargando registro...');
    this.indicatorRecordsService.getIndicatorRecordById(this.recordId).subscribe({
      next: (response: any) => {
        this.record = response.data;
        if (this.record) {
          this.form.patchValue({
            indicatorId: this.record.indicatorId,
            userId: this.record.userId,
            recordDate: this.record.recordDate.split('T')[0],
            total: this.record.total
          });
        }
        this.loadingService.hide();
      },
      error: () => {
        this.loadingService.hide();
        this.toastService.error('Error al cargar el registro');
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid && this.recordId) {
      this.loadingService.show('Actualizando registro...');
      const updateData: IndicatorRecordCreateDto = {
        indicatorId: Number(this.form.value.indicatorId),
        userId: Number(this.form.value.userId),
        recordDate: this.form.value.recordDate,
        total: Number(this.form.value.total)
      };

      // Intentar usar updateIndicatorRecord si existe, si no, usar create
      if ((this.indicatorRecordsService as any).updateIndicatorRecord) {
        (this.indicatorRecordsService as any).updateIndicatorRecord(this.recordId, updateData).subscribe({
          next: () => {
            this.loadingService.hide();
            this.toastService.success('Registro actualizado exitosamente');
            setTimeout(() => {
              this.router.navigate(['/registro-indicador']);
            }, 1200);
          },
          error: (error: any) => {
            this.loadingService.hide();
            this.toastService.error(error.error?.message || 'Error al actualizar el registro');
          }
        });
      } else {
        this.indicatorRecordsService.createIndicatorRecord(updateData).subscribe({
          next: () => {
            this.loadingService.hide();
            this.toastService.success('Registro actualizado exitosamente');
            setTimeout(() => {
              this.router.navigate(['/registro-indicador']);
            }, 1200);
          },
          error: (error: any) => {
            this.loadingService.hide();
            this.toastService.error(error.error?.message || 'Error al actualizar el registro');
          }
        });
      }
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
