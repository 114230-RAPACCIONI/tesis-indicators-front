import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {Location} from '@angular/common';
import {UserService} from '../../../core/services/user.service';
import {RoleService} from '../../../core/services/role.service';
import {AreaService} from '../../../core/services/area.service';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {RoleDto} from '../../../core/models/role.model';
import {AreaDto} from '../../../core/models/area.model';
import {Gender} from '../../../core/models/enum.model';
import {UserDtoHelper} from '../../../core/models/user.model';

@Component({
  selector: 'app-user-detail',
  imports: [
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './user-detail.component.html',
  styleUrl: './user-detail.component.css'
})
export class UserDetailComponent  implements OnInit {

  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly areaService = inject(AreaService);
  private readonly  route = inject(ActivatedRoute)
  private location = inject(Location);

  roles: RoleDto[] = [];
  areas: AreaDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  userId: number = 0;

  form: FormGroup = new FormGroup({
    id: new FormControl('', [Validators.required]),
    username: new FormControl('', [Validators.required]),
    name: new FormControl('', Validators.required),
    lastName: new FormControl('', Validators.required),
    email: new FormControl('', [Validators.required, Validators.email]),
    phoneNumber: new FormControl('', []),
    dni: new FormControl('', [Validators.minLength(8)]),
    isActive: new FormControl(true),
    gender: new FormControl(null),
    birthDate: new FormControl(''),
    documentType: new FormControl(null),
    cuil: new FormControl(''),
    hireDate: new FormControl('', Validators.required),
    terminationDate: new FormControl(''),
    professionalLicense: new FormControl(''),
    shift: new FormControl(null),
    entryTime: new FormControl(''),
    exitTime: new FormControl(''),
    address: new FormControl(''),
    profilePicturePath: new FormControl(''),
    roleId: new FormControl('', Validators.required),
    userAreas: new FormControl([], Validators.required)
  });


  ngOnInit() {
    this.userId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.userId) {
      this.loadUserData(this.userId);
    }

  }


  loadUserData(id: number): void {
    this.userService.getUserById(id).subscribe({
      next: (response) => {
        const user = response.data;

        const birthDateFormatted = user.birthDate ? new Date(user.birthDate).toISOString().split('T')[0] : '';
        const userAreas = user.userAreas ?? [];

        this.form.patchValue({
          username: user.username,
          name: user.name,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber ?? '',
          dni: user.dni ?? '',
          isActive: user.isActive,
          gender: user.gender ?? null,
          birthDate: birthDateFormatted,
          documentType: user.documentType ?? null,
          cuil: user.cuil ?? '',
          hireDate: user.hireDate ?? '',
          terminationDate: user.terminationDate ?? '',
          professionalLicense: user.professionalLicense ?? '',
          shift: user.shift ?? null,
          entryTime: user.entryTime?.substring(0, 5) ?? '',
          exitTime: user.exitTime?.substring(0, 5) ?? '',
          address: user.address ?? '',
          profilePicturePath: user.profilePicturePath ?? '',
          roleId: user.role?.id ?? '',
          userAreas: userAreas
        });

        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar usuario', err);
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  protected readonly UserDtoHelper = UserDtoHelper;
}
