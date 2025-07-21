import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { AreaService } from '../../../core/services/area.service';
import { ToastService } from '../../../core/services/toast.service';
import { UserDto } from '../../../core/models/user.model';
import { AreaDto } from '../../../core/models/area.model';

@Component({
  selector: 'app-user-assign-areas',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-assign-areas.component.html',
  styleUrls: ['./user-assign-areas.component.css']
})
export class UserAssignAreasComponent implements OnInit {
  userId: number = 0;
  user: UserDto | null = null;
  areas: AreaDto[] = [];
  selectedAreaIds: number[] = [];
  loading = false;

  constructor(
    private userService: UserService,
    private areaService: AreaService,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadUser();
    this.loadAreas();
  }

  loadUser(): void {
    this.loading = true;
    this.userService.getUserById(this.userId).subscribe({
      next: (response: any) => {
        this.user = response.data;
        this.selectedAreaIds = this.user?.userAreas.map(ua => ua.areaId) || [];
        this.loading = false;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar el usuario');
        this.loading = false;
      }
    });
  }

  loadAreas(): void {
    this.areaService.getVisibleAreas().subscribe({
      next: (response: any) => {
        this.areas = response.data;
      },
      error: (error: any) => {
        this.toastService.error('Error al cargar las áreas');
      }
    });
  }

  onAreaChange(areaId: number, event: Event): void {
    const target = event.target as HTMLInputElement;
    const isChecked = target.checked;
    
    if (isChecked) {
      if (!this.selectedAreaIds.includes(areaId)) {
        this.selectedAreaIds.push(areaId);
      }
    } else {
      this.selectedAreaIds = this.selectedAreaIds.filter(id => id !== areaId);
    }
  }

  isAreaSelected(areaId: number): boolean {
    return this.selectedAreaIds.includes(areaId);
  }

  onSubmit(): void {
    this.loading = true;

    this.userService.assignAreas(this.userId, this.selectedAreaIds).subscribe({
      next: (response: any) => {
        this.toastService.success('Áreas asignadas correctamente');
        this.router.navigate(['/users']);
        this.loading = false;
      },
      error: (error: any) => {
        this.toastService.error('Error al asignar áreas');
        this.loading = false;
      }
    });
  }
}
