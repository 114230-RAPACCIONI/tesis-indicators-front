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

