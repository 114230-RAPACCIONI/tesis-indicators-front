import {AreaDto} from './area.model';
import {BaseModel} from './base.model';
import {IndicatorType, MeasurementFrequency, AlertColor} from './enum.model';

export interface IndicatorDto  extends BaseModel {
  id?: number;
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
  isActive?: boolean;
  requiresJustification?: boolean;
  formula?: string;
}

export interface IndicatorUpdateDto {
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

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}
