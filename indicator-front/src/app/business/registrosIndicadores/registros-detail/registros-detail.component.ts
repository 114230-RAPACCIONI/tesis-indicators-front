import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {IndicatorService} from '../../../core/services/indicator.service';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {DatePipe, Location, NgClass} from '@angular/common';
import {AreaDto} from '../../../core/models/area.model';
import {IndicatorRecordsService} from '../../../core/services/indicator-records.service';
import {UserDtoHelper} from '../../../core/models/user.model';
import {ToastService} from '../../../core/services/toast.service';

@Component({
  selector: 'app-registros-detail',
  imports: [
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './registros-detail.component.html',
  styleUrl: './registros-detail.component.css'
})
export class RegistrosDetailComponent  implements OnInit {
  private readonly indicatorService = inject(IndicatorRecordsService);
  private readonly route = inject(ActivatedRoute)
  private location = inject(Location);
  private readonly toastService = inject(ToastService);

  areas: AreaDto[] = [];
  indicatorId: number = 0;

  goBack(): void {
    this.location.back();
  }

  form: FormGroup = new FormGroup({
    total: new FormControl('', Validators.required),
    recordDate: new FormControl(''),
    indicatorName: new FormControl('', Validators.required),
    userFullName: new FormControl('', Validators.required),
  });

  ngOnInit(): void {
    this.indicatorId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.indicatorId) {
      this.loadIndicatorData(this.indicatorId);
    }
  }

  private loadIndicatorData(indicatorId: number) {
    this.indicatorService.getIndicatorRecordById(indicatorId).subscribe({
      next: (response) => {
        const indicator = response.data;

        const recordDateFormatted = indicator.recordDate ? new Date(indicator.recordDate).toLocaleDateString() : '';
        this.form.patchValue({
          total: indicator.total,
          recordDate: recordDateFormatted,
          indicatorName: indicator.indicatorName,
          userFullName: indicator.userFullName
        });

        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar el indicador', err);
        this.toastService.error('Error al cargar el registro del indicador. Verifica la conexión con el servidor.');
      }
    });
  }

  protected readonly userDtoHelper = UserDtoHelper;
}
