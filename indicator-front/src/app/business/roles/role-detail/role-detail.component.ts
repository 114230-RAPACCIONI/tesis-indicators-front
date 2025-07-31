import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";
import {RoleService} from '../../../core/services/role.service';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {RoleUpdateDto} from '../../../core/models/role.model';
import {Location, NgClass} from '@angular/common';

@Component({
  selector: 'app-role-detail',
  imports: [
    ReactiveFormsModule,
  ],
  templateUrl: './role-detail.component.html',
  styleUrl: './role-detail.component.css'
})
export class RoleDetailComponent implements OnInit {
  private readonly roleService = inject(RoleService);
  private readonly route = inject(ActivatedRoute)
  private readonly router = inject(Router)
  private location = inject(Location);

  roleId: number = 0;

  goBack(): void {
    this.location.back();
  }

  form: FormGroup = new FormGroup({
    name: new FormControl('', Validators.required),
  });

  ngOnInit(): void {
    this.roleId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.roleId) {
      this.loadRoleData(this.roleId);
    }
  }

  private loadRoleData(roleId: number) {
    this.roleService.getRoleById(roleId).subscribe({
      next: (response) => {
        const role = response.data;
        this.form.patchValue({
          name: role.name,
        });

        this.form.disable();
      },
      error: (err) => {
        console.error('Error al cargar el rol', err);
      }
    });
  }

  goBackOrDefault(defaultRoute: string = '/roles') {
    if (window.history.length > 1) {
      this.location.back();
    } else {
      this.router.navigate([defaultRoute]);
    }
  }

}
