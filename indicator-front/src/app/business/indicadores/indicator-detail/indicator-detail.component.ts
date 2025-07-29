import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {IndicatorService} from '../../../core/services/indicator.service';
import {AreaDto} from '../../../core/models/area.model';
import {ToastService} from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import {NgSelectComponent} from '@ng-select/ng-select';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-indicator-detail',
  imports: [
    ReactiveFormsModule,
    NgClass,
    RouterLink,
    NgSelectModule
  ],
  templateUrl: './indicator-detail.component.html',
  styleUrl: './indicator-detail.component.css'
})
export class IndicatorDetailComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly route = inject(ActivatedRoute)
  private location = inject(Location);
  private readonly toastService = inject(ToastService);
  private readonly loadingService = inject(LoadingService);

  areas: AreaDto[] = [];
  indicatorId: number = 0;

  goBack(): void {
    this.location.back();
  }

  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
    description: new FormControl(''),
    area: new FormControl('', Validators.required),
  });

  ngOnInit(): void {
    this.indicatorId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.indicatorId) {
      this.loadIndicatorData(this.indicatorId);
    }
  }

  private loadIndicatorData(indicatorId: number) {
    this.loadingService.show('Cargando indicador...');
    this.indicatorService.getIndicatorById(indicatorId).subscribe({
      next: (response) => {
        const indicator = response.data;
        this.form.patchValue({
          name: indicator.name,
          description: indicator.description,
          area: indicator.area.name
        });
        this.form.disable();
        this.loadingService.hide();
      },
      error: (err) => {
        this.loadingService.hide();
        console.error('Error al cargar el indicador', err);
        this.toastService.error('Error al cargar el indicador. Verifica la conexión con el servidor.');
      }
    });
  }
}
