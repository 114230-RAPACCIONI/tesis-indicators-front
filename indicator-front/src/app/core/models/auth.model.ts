import { UserDto } from './user.model';

// DTO PARA LOGIN
export interface LoginDto {
  email: string;
  password: string;
}

// DTO PARA RESPUESTA DE LOGIN
export interface LoginResponseDto {
  token: string;
  user: UserDto;
}

// DTO PARA CAMBIAR LA CLAVE DEL USUARIO
export interface ChangePasswordDto {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

// DTO PARA OLVIDAR CONTRASEÑA
export interface ForgotPasswordDto {
  email: string;
}
