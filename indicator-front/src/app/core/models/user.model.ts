import {RoleDto} from './role.model';
import {AreaDto} from './area.model';
import {BaseModel} from './base.model';

export interface UserDto  extends BaseModel {
  id?: number;
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dni: string;
  isActive: boolean;
  gender: Gender;
  birthDate?: string;
  documentType: DocumentType;
  cuil: string;
  hireDate: string;
  terminationDate: string;
  professionalLicense: string;
  shift: Shift;
  entryTime: string;
  exitTime: string;
  address: string;
  profilePicturePath: string;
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

export interface CreateActivationRequestDto {
  name: string;
  lastName: string;
  email: string;
  roleId: number;
  areaId: number;
}

export interface CompleteActivationRequestDto {
  token: string;
  newPassword: string;
  username: string;
  phoneNumber: string;
  dni: string;
  gender: Gender;
  birthDate?: string;
  documentType: DocumentType;
  cuil: string;
  hireDate?: string;
  terminationDate?: string;
  professionalLicense: string;
  shift: Shift;
  entryTime: string;
  exitTime: string;
  address: string;
  profilePicturePath: string;
}

export interface ChangePasswordDto {
  userId: number;
  currentPassword: string;
  newPassword: string;
}

export enum Gender {
  MALE ,
  FEMALE ,
  OTHER
}

export enum DocumentType {
  DNI,
  PASAPORTE,
  OTRO
}

export enum Shift {
  MAÑANA,
  TARDE,
  NOCHE,
  ROTATIVO
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
