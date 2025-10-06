import {BaseModel} from './base.model';

export interface IndicatorRecordDto  extends BaseModel {
  id?: number;
  total: number;
  recordDate: string;
  indicatorId: number;
  indicatorName: string;
  userId: number;
  userFullName: string;
}
export interface  IndicatorRecordCreateDto {
  total: number;
  indicatorId: number;
  userId: number;
  recordDate: string;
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
