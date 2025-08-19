import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { AreaService } from '../../../core/services/area.service';
import { UserDto } from '../../../core/models/user.model';
import { AreaDto } from '../../../core/models/area.model';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-user-assign-areas',
  templateUrl: './user-assign-areas.component.html',
  standalone: true,
  imports: [CommonModule]
})
export class UserAssignAreasComponent implements OnInit {
  user: UserDto | null = null;
  areas: AreaDto[] = [];
  selectedAreaIds: number[] = [];
  loading = false;
  loadingUser = false;
  loadingAreas = false;
  loadError = false;
  userId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private areaService: AreaService,
    private toastService: ToastService,
    private loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.userId) {
      this.loadUser();
      this.loadAreas();
    }
  }

  private loadUser(): void {
    if (!this.userId) return;
    this.loadingUser = true;
    this.userService.getUserById(this.userId).subscribe({
      next: (response) => {
        this.user = response.data;
        this.selectedAreaIds = this.user?.userAreas?.map(ua => ua.area.id) || [];
        this.loadingUser = false;
      },
      error: (error) => {
        console.error('Error loading user:', error);
        this.loadingUser = false;
        this.loadError = true;
      }
    });
  }

  private loadAreas(): void {
    this.loadingAreas = true;
    this.areaService.getVisibleAreas().subscribe({
      next: (response) => {
        this.areas = response.data;
        this.loadingAreas = false;
      },
      error: (error) => {
        console.error('Error loading areas:', error);
        this.loadingAreas = false;
        this.loadError = true;
      }
    });
  }

  isAreaSelected(areaId: number): boolean {
    return this.selectedAreaIds.includes(areaId);
  }

  onAreaChange(areaId: number, event: any): void {
    if (event.target.checked) {
      this.selectedAreaIds.push(areaId);
    } else {
      this.selectedAreaIds = this.selectedAreaIds.filter(id => id !== areaId);
    }
  }

  onSubmit(): void {
    if (!this.userId || !this.user) return;

    this.loading = true;
    this.loadingService.show('Asignando áreas...');
    this.userService.assignAreas(this.userId, this.selectedAreaIds).subscribe({
      next: (response) => {
        this.loading = false;
        this.loadingService.hide();
        this.toastService.success('Áreas asignadas correctamente');
        this.goBack();
      },
      error: (error) => {
        this.loading = false;
        this.loadingService.hide();
        console.error('Error assigning areas:', error);
        this.toastService.error('No se pudieron asignar las áreas');
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/usuarios/seleccionar-para-asignar']);
  }
} 