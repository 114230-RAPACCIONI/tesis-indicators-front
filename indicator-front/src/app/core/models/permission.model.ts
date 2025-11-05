import { BaseModel } from './base.model';

export interface PermissionDto extends BaseModel {
  id?: number;
  name: string;
  description?: string;
  category: string;
  resource: string;
  action: string;
  isActive: boolean;
  permissionCode: string;
}

export interface CreatePermissionDto {
  name: string;
  description?: string;
  category: string;
  resource: string;
  action: string;
  isActive?: boolean;
}

export interface UpdatePermissionDto {
  name: string;
  description?: string;
  category: string;
  resource: string;
  action: string;
  isActive?: boolean;
}

export interface AssignPermissionsToRoleDto {
  roleId: number;
  permissionIds: number[];
}

export interface RolePermissionDto {
  id: number;
  roleId: number;
  roleName?: string;
  permissionId: number;
  permission?: PermissionDto;
  isActive: boolean;
  assignedDate: Date;
}
