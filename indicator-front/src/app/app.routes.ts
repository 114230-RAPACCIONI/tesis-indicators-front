import { Routes } from '@angular/router';
import {LoginComponent} from './auth/login/login.component';
import {RegisterComponent} from './auth/register/register.component';
import {authGuard} from './auth/guards.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  // {
  //   path: 'dashboard',
  //   component: DashboardComponent, // Reemplaza con tu componente
  //   canActivate: [authGuard]
  // },
  // Otras rutas protegidas
  // {
  //   path: 'profile',
  //   component: ProfileComponent, // Reemplaza con tu componente
  //   canActivate: [authGuard]
  // }
];
