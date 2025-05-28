import { UserDto} from './user.model';
import {Gender} from './enum.model';

// DTO PARA REGISTRAR EL USUARIO
export interface RegisterDto {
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

// DTO PARA LOGUEAR EL USUARIO
export interface LoginDto {
  email: string;
  password: string;
}

export interface ForgotPasswordDto {
  email: string;
}

// DTO PARA CAMBIAR LA CLAVE DEL USUARIO
export interface ChangePasswordDto {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// DTO DE RESPUESTA PARA LOGUEAR EL USUARIO
export interface LoginResponseDto {
  token: string;
  user: UserDto;
}
