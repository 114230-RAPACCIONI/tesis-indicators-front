# 🚀 Ejemplos de Servicios Angular - Indicadores Hospitalarios

## 📁 Estructura de Servicios

```typescript
// services/
├── auth.service.ts
├── user.service.ts
├── area.service.ts
├── indicator.service.ts
├── indicator-record.service.ts
├── dashboard.service.ts
├── assistant.service.ts
├── report.service.ts
├── role.service.ts
└── user-activation.service.ts
```

---

## 🔐 AuthService - Autenticación

```typescript
// services/auth.service.ts


@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  login(credentials: LoginDto): Observable<ApiResponse<LoginResponseDto>> {
    return this.http.post<ApiResponse<LoginResponseDto>>(`${this.baseUrl}/auth/login`, credentials);
  }

  register(userData: RegisterDto): Observable<ApiResponse<UserDto>> {
    return this.http.post<ApiResponse<UserDto>>(`${this.baseUrl}/auth/register`, userData);
  }

  forgotPassword(email: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/auth/forgot-password`, { email });
  }

  changePassword(passwordData: ChangePasswordDto): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.put<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/auth/change-password`, passwordData);
  }

  // Método para guardar token
  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  // Método para obtener token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Método para eliminar token (logout)
  logout(): void {
    localStorage.removeItem('token');
  }

  // Método para verificar si está autenticado
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
```

---

## 👥 UserService - Gestión de Usuarios

```typescript
// services/user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllUsers(): Observable<ApiResponse<UserDto[]>> {
    return this.http.get<ApiResponse<UserDto[]>>(`${this.baseUrl}/user/get-all-users`, {
      headers: this.getHeaders()
    });
  }

  getUserById(idUser: number): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/user/get-user-by-id/${idUser}`, {
      headers: this.getHeaders()
    });
  }

  getUserByEmail(email: string): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/user/get-user-by-email/${email}`, {
      headers: this.getHeaders()
    });
  }

  updateUser(idUser: number, userData: UserUpdateDto): Observable<ApiResponse<UserDto>> {
    return this.http.put<ApiResponse<UserDto>>(`${this.baseUrl}/user/${idUser}`, userData, {
      headers: this.getHeaders()
    });
  }

  deleteUser(idUser: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/user/${idUser}`, {
      headers: this.getHeaders()
    });
  }

  updateUserStatus(id: number, isActive: boolean): Observable<ApiResponse<boolean>> {
    return this.http.patch<ApiResponse<boolean>>(`${this.baseUrl}/user/${id}/status?isActive=${isActive}`, {}, {
      headers: this.getHeaders()
    });
  }

  getPagedUsers(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<UserDto>> {
    return this.http.get<PagedResult<UserDto>>(`${this.baseUrl}/user/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }

  getOwnProfile(): Observable<ApiResponse<UserDto>> {
    return this.http.get<ApiResponse<UserDto>>(`${this.baseUrl}/user/profile`, {
      headers: this.getHeaders()
    });
  }

  uploadProfilePicture(id: number, file: File): Observable<{path: string}> {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });

    return this.http.post<{path: string}>(`${this.baseUrl}/user/${id}/upload-photo`, formData, { headers });
  }

  assignAreas(id: number, areaIds: number[]): Observable<ApiResponse<UserDto>> {
    return this.http.post<ApiResponse<UserDto>>(`${this.baseUrl}/user/${id}/assign-areas`, { areaIds }, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 🏥 AreaService - Gestión de Áreas

```typescript
// services/area.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class AreaService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getVisibleAreas(): Observable<ApiResponse<AreaDto[]>> {
    return this.http.get<ApiResponse<AreaDto[]>>(`${this.baseUrl}/area`, {
      headers: this.getHeaders()
    });
  }

  getAreaById(idArea: number): Observable<ApiResponse<AreaDto>> {
    return this.http.get<ApiResponse<AreaDto>>(`${this.baseUrl}/area/get-area-by-id/${idArea}`, {
      headers: this.getHeaders()
    });
  }

  createArea(areaData: AreaCreateDto): Observable<ApiResponse<AreaDto>> {
    return this.http.post<ApiResponse<AreaDto>>(`${this.baseUrl}/area`, areaData, {
      headers: this.getHeaders()
    });
  }

  updateArea(idArea: number, areaData: AreaUpdateDto): Observable<ApiResponse<AreaDto>> {
    return this.http.put<ApiResponse<AreaDto>>(`${this.baseUrl}/area/${idArea}`, areaData, {
      headers: this.getHeaders()
    });
  }

  deleteArea(idArea: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/area/${idArea}`, {
      headers: this.getHeaders()
    });
  }

  getPagedAreas(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<AreaDto>> {
    return this.http.get<PagedResult<AreaDto>>(`${this.baseUrl}/area/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 📊 IndicatorService - Gestión de Indicadores

```typescript
// services/indicator.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';



@Injectable({
  providedIn: 'root'
})
export class IndicatorService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllIndicators(): Observable<ApiResponse<IndicatorDto[]>> {
    return this.http.get<ApiResponse<IndicatorDto[]>>(`${this.baseUrl}/indicador/get-all-indicators`, {
      headers: this.getHeaders()
    });
  }

  getIndicatorById(idIndicator: number): Observable<ApiResponse<IndicatorDto>> {
    return this.http.get<ApiResponse<IndicatorDto>>(`${this.baseUrl}/indicador/get-indicator-by-id/${idIndicator}`, {
      headers: this.getHeaders()
    });
  }

  createIndicator(indicatorData: IndicatorCreateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.http.post<ApiResponse<IndicatorDto>>(`${this.baseUrl}/indicador`, indicatorData, {
      headers: this.getHeaders()
    });
  }

  updateIndicator(idIndicator: number, indicatorData: IndicatorUpdateDto): Observable<ApiResponse<IndicatorDto>> {
    return this.http.put<ApiResponse<IndicatorDto>>(`${this.baseUrl}/indicador/${idIndicator}`, indicatorData, {
      headers: this.getHeaders()
    });
  }

  deleteIndicator(idIndicator: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/indicador/${idIndicator}`, {
      headers: this.getHeaders()
    });
  }

  getPagedIndicators(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorDto>> {
    return this.http.get<PagedResult<IndicatorDto>>(`${this.baseUrl}/indicador/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 📈 IndicatorRecordService - Registros de Indicadores

```typescript
// services/indicator-record.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class IndicatorRecordService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllIndicatorRecords(): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/get-all-indicator-records`, {
      headers: this.getHeaders()
    });
  }

  getIndicatorRecordById(idIndicator: number): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.http.get<ApiResponse<IndicatorRecordDto>>(`${this.baseUrl}/indicatorrecord/indicator-records-by-id/${idIndicator}`, {
      headers: this.getHeaders()
    });
  }

  createIndicatorRecord(recordData: IndicatorRecordCreateDto): Observable<ApiResponse<IndicatorRecordDto>> {
    return this.http.post<ApiResponse<IndicatorRecordDto>>(`${this.baseUrl}/indicatorrecord`, recordData, {
      headers: this.getHeaders()
    });
  }

  deleteIndicatorRecord(id: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/indicatorrecord/${id}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsByArea(areaId: number): Observable<ApiResponse<IndicatorRecordDto[]>> {
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/area/${areaId}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsByAreaAndDate(areaId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/area/${areaId}/range?from=${fromStr}&to=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getRecordsByIndicatorAndDate(indicatorId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorRecordDto[]>> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<IndicatorRecordDto[]>>(`${this.baseUrl}/indicatorrecord/indicator/${indicatorId}/range?from=${fromStr}&to=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getPagedIndicatorRecords(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<IndicatorRecordDto>> {
    return this.http.get<PagedResult<IndicatorRecordDto>>(`${this.baseUrl}/indicatorrecord/paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 🎯 DashboardService - Dashboard y KPIs

```typescript
// services/dashboard.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface KpiDashboardDto {
  id: number;
  name: string;
  value: number;
  unit: string;
  target: number;
  percentage: number;
  icon: string;
  color: string;
  trend: string;
  areaName: string;
  period: string;
}

export interface IndicatorSummaryDto {
  id: number;
  name: string;
  currentValue: number;
  targetValue: number;
  percentage: number;
  unit: string;
  trend: string;
}

export interface TrendDataDto {
  date: string;
  value: number;
  target: number;
}

export interface AlertSummaryDto {
  id: number;
  indicatorName: string;
  message: string;
  severity: string;
  date: string;
}

export interface ComparisonDataDto {
  areas: string[];
  indicators: string[];
  data: number[][];
}

export interface TargetVsActualDto {
  indicatorId: number;
  indicatorName: string;
  target: number;
  actual: number;
  percentage: number;
  unit: string;
}

export interface ShiftEfficiencyDto {
  shift: string;
  efficiency: number;
  target: number;
  percentage: number;
}

export interface CriticalIndicatorDto {
  id: number;
  name: string;
  value: number;
  target: number;
  status: string;
  priority: string;
}

export interface PredictionDataDto {
  indicatorId: number;
  indicatorName: string;
  predictions: PredictionPointDto[];
  confidence: number;
}

export interface PredictionPointDto {
  date: string;
  value: number;
  confidence: number;
}

export interface ExecutiveSummaryDto {
  totalIndicators: number;
  criticalIndicators: number;
  overallPerformance: number;
  topPerformers: string[];
  areasOfConcern: string[];
  recommendations: string[];
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getKpis(areaId?: number, period?: string): Observable<KpiDashboardDto[]> {
    let url = `${this.baseUrl}/dashboard/kpis`;
    const params = new URLSearchParams();
    if (areaId) params.append('areaId', areaId.toString());
    if (period) params.append('period', period);
    if (params.toString()) url += '?' + params.toString();
    return this.http.get<KpiDashboardDto[]>(url, { headers: this.getHeaders() });
  }

  getDashboardData(): Observable<ApiResponse<KpiDashboardDto>> {
    return this.http.get<ApiResponse<KpiDashboardDto>>(`${this.baseUrl}/dashboard/data`, {
      headers: this.getHeaders()
    });
  }

  getKpisByArea(areaId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<IndicatorSummaryDto[]>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<IndicatorSummaryDto[]>>(`${this.baseUrl}/dashboard/area/${areaId}/kpis?fromDate=${fromStr}&toDate=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getIndicatorTrends(indicatorId: number, days: number = 30): Observable<ApiResponse<TrendDataDto[]>> {
    return this.http.get<ApiResponse<TrendDataDto[]>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/trends?days=${days}`, {
      headers: this.getHeaders()
    });
  }

  getActiveAlerts(): Observable<ApiResponse<AlertSummaryDto[]>> {
    return this.http.get<ApiResponse<AlertSummaryDto[]>>(`${this.baseUrl}/dashboard/alerts`, {
      headers: this.getHeaders()
    });
  }

  compareAreas(areaIds: number[], fromDate: Date, toDate: Date): Observable<ApiResponse<ComparisonDataDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.post<ApiResponse<ComparisonDataDto>>(`${this.baseUrl}/dashboard/compare-areas?fromDate=${fromStr}&toDate=${toStr}`, areaIds, {
      headers: this.getHeaders()
    });
  }

  getTargetVsActual(indicatorId: number, fromDate: Date, toDate: Date): Observable<ApiResponse<TargetVsActualDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<TargetVsActualDto>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/target-vs-actual?fromDate=${fromStr}&toDate=${toStr}`, {
      headers: this.getHeaders()
    });
  }

  getEfficiencyByShift(areaId: number, date: Date): Observable<ApiResponse<ShiftEfficiencyDto[]>> {
    const dateStr = date.toISOString();
    return this.http.get<ApiResponse<ShiftEfficiencyDto[]>>(`${this.baseUrl}/dashboard/area/${areaId}/efficiency-by-shift?date=${dateStr}`, {
      headers: this.getHeaders()
    });
  }

  getCriticalIndicators(): Observable<ApiResponse<CriticalIndicatorDto[]>> {
    return this.http.get<ApiResponse<CriticalIndicatorDto[]>>(`${this.baseUrl}/dashboard/critical-indicators`, {
      headers: this.getHeaders()
    });
  }

  getPredictions(indicatorId: number, daysAhead: number = 7): Observable<ApiResponse<PredictionDataDto>> {
    return this.http.get<ApiResponse<PredictionDataDto>>(`${this.baseUrl}/dashboard/indicator/${indicatorId}/predictions?daysAhead=${daysAhead}`, {
      headers: this.getHeaders()
    });
  }

  getExecutiveSummary(fromDate: Date, toDate: Date): Observable<ApiResponse<ExecutiveSummaryDto>> {
    const fromStr = fromDate.toISOString();
    const toStr = toDate.toISOString();
    return this.http.get<ApiResponse<ExecutiveSummaryDto>>(`${this.baseUrl}/dashboard/executive-summary?fromDate=${fromStr}&toDate=${toStr}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 🤖 AssistantService - Asistente IA

```typescript
// services/assistant.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

export interface AskRequest {
  question: string;
}

export interface ReportRequest {
  context: string;
}

@Injectable({
  providedIn: 'root'
})
export class AssistantService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  ask(question: string): Observable<{answer: string}> {
    return this.http.post<{answer: string}>(`${this.baseUrl}/assistant/ask`, { question });
  }

  generateReport(context: string): Observable<{report: string}> {
    return this.http.post<{report: string}>(`${this.baseUrl}/assistant/report`, { context });
  }

  testConnection(): Observable<{status: string, response: string, timestamp: string}> {
    return this.http.get<{status: string, response: string, timestamp: string}>(`${this.baseUrl}/assistant/test`);
  }
}
```

---

## 📋 ReportService - Reportes

```typescript
// services/report.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getIndicatorSummary(areaId: number, from: Date, to: Date): Observable<ApiResponse<IndicatorSummaryDto[]>> {
    const fromStr = from.toISOString();
    const toStr = to.toISOString();
    return this.http.get<ApiResponse<IndicatorSummaryDto[]>>(`${this.baseUrl}/report/area/${areaId}/summary?from=${fromStr}&to=${toStr}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 👤 RoleService - Gestión de Roles

```typescript
// services/role.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  getAllRoles(): Observable<ApiResponse<RoleDto[]>> {
    return this.http.get<ApiResponse<RoleDto[]>>(`${this.baseUrl}/roles/get-all-roles`, {
      headers: this.getHeaders()
    });
  }

  getRoleById(idRole: number): Observable<ApiResponse<RoleDto>> {
    return this.http.get<ApiResponse<RoleDto>>(`${this.baseUrl}/roles/get-role-by-Id/${idRole}`, {
      headers: this.getHeaders()
    });
  }

  createRole(roleData: RoleCreateDto): Observable<ApiResponse<RoleDto>> {
    return this.http.post<ApiResponse<RoleDto>>(`${this.baseUrl}/roles`, roleData, {
      headers: this.getHeaders()
    });
  }

  updateRole(idRole: number, roleData: RoleUpdateDto): Observable<ApiResponse<RoleDto>> {
    return this.http.put<ApiResponse<RoleDto>>(`${this.baseUrl}/roles/${idRole}`, roleData, {
      headers: this.getHeaders()
    });
  }

  deleteRole(idRole: number): Observable<ApiResponse<HttpStatusCode>> {
    return this.http.delete<ApiResponse<HttpStatusCode>>(`${this.baseUrl}/roles/${idRole}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 🔐 UserActivationService - Activación de Usuarios

```typescript
// services/user-activation.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';



@Injectable({
  providedIn: 'root'
})
export class UserActivationService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  registerUser(userData: CreateActivationRequestDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/admin/register-user`, userData, {
      headers: this.getHeaders()
    });
  }

  completeRegistration(activationData: CompleteActivationRequestDto): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/complete-registration`, activationData);
  }

  getInactiveUsers(): Observable<ApiResponse<CreateActivationResponseDto[]>> {
    return this.http.get<ApiResponse<CreateActivationResponseDto[]>>(`${this.baseUrl}/inactive`, {
      headers: this.getHeaders()
    });
  }

  resendActivationEmail(email: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.baseUrl}/resend-activation`, email);
  }

  getPagedInactiveUsers(pageNumber: number = 1, pageSize: number = 10): Observable<PagedResult<CreateActivationResponseDto>> {
    return this.http.get<PagedResult<CreateActivationResponseDto>>(`${this.baseUrl}/users/inactive-paged?pageNumber=${pageNumber}&pageSize=${pageSize}`, {
      headers: this.getHeaders()
    });
  }
}
```

---

## 🔧 Interfaces Comunes

```typescript
// models/api-response.model.ts
export interface ApiResponse<T> {
  success: boolean;
  statusCode: HttpStatusCode;
  message: string;
  data: T;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

// models/user.model.ts
export interface UserDto {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  gender: string;
  birthDate: string;
  phone: string;
  isActive: boolean;
  role: RoleDto;
  areas: AreaDto[];
}

// models/area.model.ts
export interface AreaDto {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}

// models/indicator.model.ts
export interface IndicatorDto {
  id: number;
  name: string;
  description: string;
  unit: string;
  target: number;
  area: AreaDto;
  isActive: boolean;
}

// models/role.model.ts
export interface RoleDto {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
}
```

---

## 🚀 Ejemplo de Uso en Componentes

```typescript
// components/login/login.component.ts
import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginData = {
    email: '',
    password: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    this.authService.login(this.loginData).subscribe({
      next: (response) => {
        if (response.success) {
          this.authService.setToken(response.data.token);
          this.router.navigate(['/dashboard']);
        } else {
          console.error('Error de login:', response.message);
        }
      },
      error: (error) => {
        console.error('Error de conexión:', error);
      }
    });
  }
}
```

```typescript
// components/dashboard/dashboard.component.ts
import { Component, OnInit } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent implements OnInit {
  kpis: KpiDashboardDto[] = [];
  loading = false;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadKpis();
  }

  loadKpis(): void {
    this.loading = true;
    this.dashboardService.getKpis().subscribe({
      next: (kpis) => {
        this.kpis = kpis;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando KPIs:', error);
        this.loading = false;
      }
    });
  }
}
```

---

## 📝 Notas de Implementación

1. **Environment**: Configura `environment.ts` con la URL de tu API
2. **Interceptors**: Considera usar interceptors para manejar tokens automáticamente
3. **Error Handling**: Implementa manejo de errores global
4. **Loading States**: Usa loading states para mejorar UX
5. **TypeScript**: Aprovecha el tipado fuerte de TypeScript
6. **RxJS**: Usa operadores como `catchError`, `map`, `switchMap` según necesites

Esta documentación te proporciona todos los servicios necesarios para conectar tu frontend Angular con el backend. 🚀 
