import {BaseModel} from './base.model';

export interface RoleDto  extends BaseModel {
  id?: number;
  name: string;
}

export interface RoleCreateDto {
  name: string;
}

export interface RoleUpdateDto {
  name: string;
}


interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  statusCode: number;
}

interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}