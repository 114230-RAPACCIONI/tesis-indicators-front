import {AreaDto} from './area.model';
import {BaseModel} from './base.model';

export interface IndicatorDto  extends BaseModel {
  id?: number;
  name: string;
  description: string;
  area: AreaDto;
  recordIds: number[];
}

export interface IndicatorCreateDto {
  name: string;
  description: string;
  areaId: number;
}

export interface IndicatorUpdateDto {
  name: string;
  description: string;
  areaId: number;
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
