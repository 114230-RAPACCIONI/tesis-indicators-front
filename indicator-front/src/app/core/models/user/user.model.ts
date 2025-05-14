import {RoleDto} from '../roles/role.model';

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
}

export interface ChangePasswordDto {
  userId: number;
  currentPassword: string;
  newPassword: string;
}

export enum Gender {
  MALE = 'MASCULINO',
  FEMALE = 'FEMENINO',
  OTHER = 'OTRO'
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
