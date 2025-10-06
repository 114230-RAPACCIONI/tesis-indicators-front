import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {AreaUpdateDto} from '../../../core/models/area.model';
import {Location, NgClass} from '@angular/common';

@Component({
  selector: 'app-area-detail',
  imports: [
    ReactiveFormsModule,
    NgClass,
    RouterLink
  ],
  templateUrl: './area-detail.component.html',
  styleUrl: './area-detail.component.css'
})
export class AreaDetailComponent implements OnInit {
  private readonly areaService = inject(AreaService);
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router)
  private location = inject(Location);

  areaId: number = 0;

  goBack(): void {
    this.location.back();
  }

  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
    description: new FormControl(''),
  });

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
        this.form.patchValue({
          name: area.name,
          description: area.description,
        });

        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar el área', err);
      }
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
