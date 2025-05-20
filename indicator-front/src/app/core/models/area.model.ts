import {BaseModel} from './base.model';

export interface AreaDto extends BaseModel {
  id?: number;
  name: string;
  description: string;
}

export interface AreaCreateDto {
  name: string;
  description: string;
}

export interface AreaUpdateDto {
  name: string;
  description: string;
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
