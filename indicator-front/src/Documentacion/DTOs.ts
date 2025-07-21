// DTOs y enums generados a partir del backend .NET

// ----------- ENUMS -----------
export type AlertColor = 'Green' | 'Yellow' | 'Orange' | 'Red';
export type IndicatorType = 'Quantity' | 'Percentage' | 'Time' | 'Rate' | 'Index';
export type MeasurementFrequency = 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Yearly';
// Agrega aquí otros enums según los modelos del backend...

// ----------- AREA -----------
export interface AreaDto {
  id: number;
  name: string;
  description: string;
  userIds: number[];
  indicatorIds: number[];
}
export interface AreaCreateDto {
  name: string;
  description: string;
}

// ----------- USER -----------
export interface UserDto {
  id: number;
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dni?: string;
  isActive: boolean;
  gender?: string; // Enum Gender
  birthDate?: string; // Date
  documentType?: string; // Enum DocumentType
  cuil?: string;
  hireDate?: string; // Date
  terminationDate?: string; // Date
  professionalLicense?: string;
  shift?: string; // Enum Shift
  entryTime?: string; // TimeSpan
  exitTime?: string; // TimeSpan
  address?: string;
  profilePicturePath?: string;
  role: RoleDto;
  userAreas: UserAreaDto[];
}
export interface UserUpdateDto {
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dni?: string;
  gender?: string;
  birthDate?: string;
  documentType?: string;
  cuil?: string;
  hireDate?: string;
  terminationDate?: string;
  professionalLicense?: string;
  shift?: string;
  entryTime?: string;
  exitTime?: string;
  address?: string;
  roleId: number;
  isActive: boolean;
  areaIds: number[];
}
export interface AssignUserAreasRequest {
  areaIds: number[];
}

// ----------- ROLE -----------
export interface RoleDto {
  id: number;
  name: string;
}
export interface RoleCreateDto {
  name: string;
}
export interface RoleUpdateDto {
  name: string;
}

// ----------- USER AREA -----------
export interface UserAreaDto {
  id: number;
  userId: number;
  areaId: number;
  assignedAt: string; // Date
  area: AreaDto;
}

// ----------- AUTH -----------
interface LoginDto {
  email: string;
  password: string;
}

interface LoginResponseDto {
  token: string;
  user: UserDto;
}
export interface ChangePasswordDto {
  token: string;
  newPassword: string;
  confirmPassword: string;
}
export interface ForgotPasswordDto {
  email: string;
}

// ----------- REGISTER -----------
interface RegisterDto {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  gender: string;
  birthDate: string;
  phone: string;
  roleId: number;
  areaIds: number[];
}

// ----------- INDICATOR -----------
export interface IndicatorDto {
  id: number;
  name: string;
  description: string;
  area: AreaDto;
  unit?: string;
  type: IndicatorType;
  frequency: MeasurementFrequency;
  target: number;
  minLimit: number;
  maxLimit: number;
  alertColor: AlertColor;
  isActive: boolean;
  requiresJustification: boolean;
  formula?: string;
  recordIds: number[];
}
export interface IndicatorCreateDto {
  name: string;
  description: string;
  areaId: number;
  unit?: string;
  type: IndicatorType;
  frequency: MeasurementFrequency;
  target: number;
  minLimit: number;
  maxLimit: number;
  alertColor: AlertColor;
  isActive: boolean;
  requiresJustification: boolean;
  formula?: string;
}
export interface IndicatorUpdateDto extends IndicatorCreateDto {}

// ----------- INDICATOR RECORD -----------
export interface IndicatorRecordDto {
  id: number;
  total: number;
  recordDate: string;
  indicatorId: number;
  indicatorName: string;
  userId: number;
  userFullName: string;
}
export interface IndicatorRecordCreateDto {
  total: number;
  indicatorId: number;
  userId: number;
  recordDate: string;
}

// ----------- KPI -----------
export interface KpiDashboardDto {
  id: number;
  name: string;
  value: number;
  unit: string;
  goal: number;
  trend: number;
  icon: string;
  color: string;
  areaId: number;
  areaName: string;
  period: string;
}
export interface AlertSummaryDto {
  id: number;
  title: string;
  message: string;
  type: string;
  severity: string;
  alertDate: string;
  isResolved: boolean;
  indicatorName?: string;
  areaName?: string;
  color?: string;
  createdAt: string;
  isActive: boolean;
}
export interface AreaComparisonDto {
  areaId: number;
  areaName: string;
  indicators: IndicatorComparisonDto[];
  totalScore: number;
  performance: string;
  color: string;
}
export interface IndicatorComparisonDto {
  indicatorName: string;
  averageValue: number;
  totalRecords: number;
  target: number;
}
export interface CriticalIndicatorDto {
  indicatorId: number;
  indicatorName: string;
  areaName: string;
  currentValue: number;
  targetValue: number;
  minLimit: number;
  maxLimit: number;
  status: string;
  trend: string;
  lastUpdated: string;
  alertLevel: string;
}
export interface ExecutiveSummaryDto {
  period: string;
  totalIndicators: number;
  totalRecords: number;
  averageEfficiency: number;
  targetAchievement: number;
  topPerformers: KeyPerformanceIndicatorDto[];
  areaSummaries: AreaSummaryDto[];
  trendSummary: TrendSummaryDto;
}
export interface KeyPerformanceIndicatorDto {
  name: string;
  value: number;
  target: number;
  achievement: number;
}
export interface AreaSummaryDto {
  areaName: string;
  totalRecords: number;
  averageValue: number;
  efficiency: number;
}
export interface TrendSummaryDto {
  overallTrend: string;
  improvementAreas: string[];
  recommendations: string[];
}
export interface TargetVsActualDto {
  indicatorId: number;
  indicatorName: string;
  unit: string;
  target: number;
  actual: number;
  deviation: number;
  deviationPercentage: number;
  variance: number;
  variancePercentage: number;
  status: string;
  color: string;
  fromDate: string;
  toDate: string;
  monthlyData: MonthlyDataDto[];
}
export interface MonthlyDataDto {
  month: string;
  target: number;
  actual: number;
  variance: number;
}
export interface PredictionDataDto {
  indicatorId: number;
  indicatorName: string;
  predictions: PredictionPointDto[];
  accuracy: number;
  trend: string;
}
export interface PredictionPointDto {
  date: string;
  value: number;
}

// ----------- USER ACTIVATION -----------
export interface CreateActivationRequestDto {
  name: string;
  lastName: string;
  email: string;
  roleId: number;
  areaId: number;
}
export interface CreateActivationResponseDto {
  name: string;
  lastName: string;
  email: string;
  role: RoleDto;
  area: AreaDto;
}

// ----------- PROFILE -----------
export interface UploadPhotoRequest {
  // En Angular, para subir archivos se usa FormData, pero si se tipa:
  file: File;
}

// ----------- RESPUESTAS GENERALES -----------
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
  statusCode: number;
}
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

// Agrega aquí cualquier DTO faltante según el backend...
