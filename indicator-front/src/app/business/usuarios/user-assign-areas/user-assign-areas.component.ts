import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { AreaService } from '../../../core/services/area.service';
import { UserDto } from '../../../core/models/user.model';
import { AreaDto } from '../../../core/models/area.model';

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
  userId: number | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private userService: UserService,
    private areaService: AreaService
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
    
    this.userService.getUserById(this.userId).subscribe({
      next: (response) => {
        this.user = response.data;
        this.selectedAreaIds = this.user?.userAreas?.map(ua => ua.area.id) || [];
      },
      error: (error) => {
        console.error('Error loading user:', error);
      }
    });
  }

  private loadAreas(): void {
    this.areaService.getAreas().subscribe({
      next: (response) => {
        this.areas = response.data;
      },
      error: (error) => {
        console.error('Error loading areas:', error);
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
    
    // Aquí deberías llamar al servicio para actualizar las áreas del usuario
    // this.userService.assignAreasToUser(this.userId, this.selectedAreaIds).subscribe({
    //   next: (response) => {
    //     this.loading = false;
    //     // Mostrar mensaje de éxito
    //     this.goBack();
    //   },
    //   error: (error) => {
    //     this.loading = false;
    //     console.error('Error assigning areas:', error);
    //     // Mostrar mensaje de error
    //   }
    // });

    // Por ahora, simulamos el éxito
    setTimeout(() => {
      this.loading = false;
      this.goBack();
    }, 1000);
  }

  goBack(): void {
    this.router.navigate(['/usuarios/seleccionar-para-asignar']);
  }
} 