import {inject, Injectable} from '@angular/core';
import {environment} from '../../../environmets/environment';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {
  ApiResponse,
  CompleteActivationRequestDto,
  CreateActivationRequestDto,
  CreateActivationResponseDto
} from '../models/user.model';
import {AreaCreateDto, AreaDto, AreaUpdateDto, PagedResult} from '../models/area.model';

@Injectable({
  providedIn: 'root'
})
export class RegisterUserService {

  private apiUrl = `${environment.indicatorApiUrl}`;
  private readonly http = inject(HttpClient);

  registerUser(requestDto: CreateActivationRequestDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.apiUrl}/admin/register-user`, requestDto);
  }

  completeRegistration(requestDto: CompleteActivationRequestDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.apiUrl}/complete-registration`, requestDto);
  }

  getInactiveUsers(): Observable<ApiResponse<CreateActivationResponseDto[]>> {
    return this.http.get<ApiResponse<CreateActivationResponseDto[]>>(`${this.apiUrl}/inactive`);
  }

  getPagedInactiveUsers(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<CreateActivationResponseDto>> {
    return this.http.get<PagedResult<CreateActivationResponseDto>>(`${this.apiUrl}/users/inactive-paged?pageNumber=${pageNumber}&pageSize=${pageSize}`);
  }
}
