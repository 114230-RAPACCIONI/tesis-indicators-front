import { UserDto} from './user.model';
import {Gender} from './enum.model';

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

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  token: string;
  user: UserDto;
}
