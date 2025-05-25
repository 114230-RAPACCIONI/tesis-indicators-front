import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {Location, NgClass} from '@angular/common';
import {IndicatorService} from '../../../core/services/indicator.service';
import {AreaDto} from '../../../core/models/area.model';

@Component({
  selector: 'app-indicator-detail',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgClass,
    RouterLink
  ],
  templateUrl: './indicator-detail.component.html',
  styleUrl: './indicator-detail.component.css'
})
export class IndicatorDetailComponent implements OnInit {
  private readonly indicatorService = inject(IndicatorService);
  private readonly route = inject(ActivatedRoute)
  private location = inject(Location);

  areas: AreaDto[] = [];
  errorMessage = '';
  successMessage = '';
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
    this.indicatorService.getIndicatorById(indicatorId).subscribe({
      next: (response) => {
        const indicator = response.data;
        this.form.patchValue({
          name: indicator.name,
          description: indicator.description,
          area: indicator.area.name
        });

        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar el indicador', err);
      }
    });
  }


}
