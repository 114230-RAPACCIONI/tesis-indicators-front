import {RoleDto} from './role.model';
import {AreaDto} from './area.model';

export interface UserDetailDto {
  id?: number;
  name: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dni: string;
  isActive: boolean;
  gender: Gender;
  birthDate?: string;
  role: RoleDto;
  areas: AreaDto[];
}
export interface UserDto {
  id?: number;
  name: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dni: string;
  isActive: boolean;
  gender: Gender;
  birthDate?: string;
  role: RoleDto;
  areas: AreaDto[];
}

export interface UserCreateDto {
  name: string;
  lastName: string;
  email: string;
  password: string;
  phoneNumber: string;
  dni: string;
  gender: Gender;
  birthDate?: string;
  roleId: number;
  areaIds: number[];
}

export interface UserUpdateDto {
  name: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dni: string;
  gender: Gender;
  birthDate?: string;
  roleId: number;
  isActive: boolean;
  areaIds: number[];
}

export interface ChangePasswordDto {
  userId: number;
  currentPassword: string;
  newPassword: string;
}

export enum Gender {
  MALE = 0,
  FEMALE = 1,
  OTHER = 2
}


export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
