import { Injectable } from '@angular/core';
import { environment } from '../../../environmets/environment';
import { Observable } from 'rxjs';
import {
  ApiResponse,
  CompleteActivationRequestDto,
  CreateActivationRequestDto,
  CreateActivationResponseDto
} from '../models/user.model';
import { PagedResult } from '../models/area.model';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class RegisterUserService extends BaseService {

  protected get apiUrl(): string {
    return `${environment.indicatorApiUrl}`;
  }

  registerUser(requestDto: CreateActivationRequestDto): Observable<ApiResponse<string>> {
    return this.post<ApiResponse<string>>('/admin/register-user', requestDto, true, 'Registrando usuario...');
  }

  completeRegistration(requestDto: CompleteActivationRequestDto): Observable<ApiResponse<string>> {
    return this.post<ApiResponse<string>>('/complete-registration', requestDto, true, 'Completando registro...');
  }

  getInactiveUsers(): Observable<ApiResponse<CreateActivationResponseDto[]>> {
    return this.get<ApiResponse<CreateActivationResponseDto[]>>('/inactive');
  }

  resendActivationEmailAsync(email: string): Observable<ApiResponse<string>> {
    return this.post<ApiResponse<string>>('/resend-activation', email, true, 'Reenviando email...');
  }

  getPagedInactiveUsers(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<CreateActivationResponseDto>> {
    return this.get<PagedResult<CreateActivationResponseDto>>(`/users/inactive-paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
