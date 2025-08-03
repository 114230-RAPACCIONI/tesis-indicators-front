import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Location, NgClass } from '@angular/common';
import { IndicatorRecordsService } from '../../../core/services/indicator-records.service';
import { IndicatorService } from '../../../core/services/indicator.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { IndicatorRecordDto } from '../../../core/models/indicatorRecord.model';
import { IndicatorDto } from '../../../core/models/indicator.model';

@Component({
  selector: 'app-registros-detail',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './registros-detail.component.html',
  styleUrl: './registros-detail.component.css'
})
export class RegistrosDetailComponent implements OnInit {
  private readonly indicatorRecordsService = inject(IndicatorRecordsService);
  private readonly indicatorService = inject(IndicatorService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  recordId: number = 0;
  record: IndicatorRecordDto | null = null;
  selectedIndicator: IndicatorDto | null = null;

  goBackOrDefault(): void {
    this.router.navigate(['/registro-indicador']);
  }

  form: FormGroup = new FormGroup({
    indicatorName: new FormControl('', Validators.required),
    userFullName: new FormControl('', Validators.required),
    recordDate: new FormControl('', Validators.required),
    total: new FormControl('', Validators.required)
  });

  ngOnInit(): void {
    this.recordId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.recordId) {
      this.loadRecordData(this.recordId);
    }
  }

  private loadRecordData(recordId: number) {
    this.loadingService.show('Cargando registro...');
    this.indicatorRecordsService.getIndicatorRecordById(recordId).subscribe({
      next: (response) => {
        this.record = response.data;

        // Cargar información del indicador asociado INMEDIATAMENTE
        if (this.record?.indicatorId) {
          this.loadIndicatorInfo(this.record.indicatorId);
        }

        this.form.patchValue({
          indicatorName: this.record?.indicatorName || '',
          userFullName: this.record?.userFullName || '',
          recordDate: this.record?.recordDate ? new Date(this.record.recordDate).toLocaleDateString('es-ES') : '',
          total: this.record?.total || ''
        });

        this.form.disable();
        this.loadingService.hide();
      },
      error: (err) => {
        this.loadingService.hide();
        console.error('Error al cargar el registro', err);
        this.toastService.error('Error al cargar el registro. Verifica la conexión con el servidor.');
      }
    });
  }

  private loadIndicatorInfo(indicatorId: number) {
    this.indicatorService.getIndicatorById(indicatorId).subscribe({
      next: (response) => {
        this.selectedIndicator = response.data;
        console.log('Indicador cargado:', this.selectedIndicator);
      },
      error: (err) => {
        console.error('Error al cargar información del indicador', err);
        this.toastService.error('Error al cargar información del indicador');
      }
    });
  }
}
