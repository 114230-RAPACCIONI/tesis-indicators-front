import { RoleDto } from './role.model';
import { AreaDto } from './area.model';

// Enums en español
export type Gender = 'Masculino' | 'Femenino' | 'Otro';
export type DocumentType = 'DNI' | 'Pasaporte' | 'Otro';
export type Shift = 'Mañana' | 'Tarde' | 'Noche' | 'Rotativo';

export interface UserDto {
  id: number;
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  dni?: string | null;
  isActive: boolean;
  gender?: Gender | null;
  birthDate?: string | null; // ISO string
  documentType?: DocumentType | null;
  cuil?: string | null;
  hireDate?: string | null; // ISO string
  terminationDate?: string | null; // ISO string
  professionalLicense?: string | null;
  shift?: Shift | null;
  entryTime?: string | null; // HH:mm:ss
  exitTime?: string | null; // HH:mm:ss
  address?: string | null;
  profilePicturePath?: string | null;
  role: RoleDto;
  userAreas: UserAreaDto[];
}

export interface UserUpdateDto {
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  dni?: string | null;
  gender?: Gender | null;
  birthDate?: string | null;
  documentType?: DocumentType | null;
  cuil?: string | null;
  hireDate?: string | null;
  terminationDate?: string | null;
  professionalLicense?: string | null;
  shift?: Shift | null;
  entryTime?: string | null;
  exitTime?: string | null;
  address?: string | null;
  roleId: number;
  isActive: boolean;
  areaIds: number[];
}

// DTOs para activación de usuarios
export interface CreateActivationRequestDto {
  name: string;
  lastName: string;
  email: string;
  roleId: number;
  areaId: number;
}

export interface CreateActivationResponseDto {
  name: string;
  lastName: string;
  email: string;
  role: RoleDto;
  area: AreaDto;
}

export interface CompleteActivationRequestDto {
  token: string;
  newPassword: string;
  username: string;
  phoneNumber: string;
  dni?: string;
  gender: number;
  birthDate?: string;
  documentType: number;
  cuil: string;
  professionalLicense?: string;
  shift: number;
  entryTime: string;
  exitTime: string;
  address?: string;
}

export interface AssignUserAreasRequest {
  areaIds: number[];
}

export interface UserAreaDto {
  id: number;
  userId: number;
  areaId: number;
  area: AreaDto;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

// Utilities para trabajar con el UserDto
export class UserDtoHelper {

  static getRoleName(user: UserDto): string {
    return user.role?.name || 'Sin rol asignado';
  }

  // O si quieres un metodo más específico que tome solo el rol
  static getRoleNameFromRole(role: RoleDto | null | undefined): string {
    return role?.name || 'Sin rol asignado';
  }

  // Calcula las áreas a partir de userAreas
  static getAreas(user: UserDto): AreaDto[] {
    return user.userAreas?.map(ua => ua.area).filter(area => area !== undefined) ?? [];
  }

  // Calcula los nombres de las áreas
  static getAreaNames(user: UserDto): string[] {
    return this.getAreas(user).map(area => area.name ?? '(sin nombre)');
  }

  // Metodo para obtener las áreas de un usuario como string
  static getUserAreas(user: UserDto): string {
    if (!user.userAreas || user.userAreas.length === 0) {
      return 'Sin área asignada';
    }
    return user.userAreas.map(userArea => userArea.area.name).join(', ');
  }
  // Calcula el nombre completo
  static getFullName(user: UserDto): string {
    return `${user.name} ${user.lastName}`;
  }

  // Calcula la edad
  static getAge(user: UserDto): number | null {
    if (!user.birthDate) return null;

    const today = new Date();
    const birthDate = new Date(user.birthDate);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  // Formatea la hora de entrada
  static formatEntryTime(user: UserDto): string | null {
    if (!user.entryTime) return null;
    // Si viene como "08:30:00", extraer solo "08:30"
    return user.entryTime.substring(0, 5);
  }

  // Formatea la hora de salida
  static formatExitTime(user: UserDto): string | null {
    if (!user.exitTime) return null;
    // Si viene como "17:30:00", extraer solo "17:30"
    return user.exitTime.substring(0, 5);
  }

  // Convierte enum a string legible
  static getGenderName(gender?: string): string | null {
    if (gender === undefined || gender === null) return null;
    const normalized = gender.trim().toLowerCase();
    const mapping: Record<string, string> = {
      masculino: 'Masculino',
      hombre: 'Masculino',
      male: 'Masculino',
      femenino: 'Femenino',
      mujer: 'Femenino',
      female: 'Femenino',
      otro: 'Otro',
      other: 'Otro'
    };
    return mapping[normalized] ?? null;
  }

  static getDocumentTypeName(docType?: string): string | null {
    if (docType === undefined || docType === null) return null;
    const normalized = docType.trim().toLowerCase();
    const mapping: Record<string, string> = {
      dni: 'DNI',
      documento: 'DNI',
      'documento nacional de identidad': 'DNI',
      pasaporte: 'Pasaporte',
      passport: 'Pasaporte',
      otro: 'Otro',
      other: 'Otro'
    };
    return mapping[normalized] ?? null;
  }

  static getShiftName(shift?: string): string | null {
    if (shift === undefined || shift === null) return null;
    const normalized = shift.trim().toLowerCase();
    const mapping: Record<string, string> = {
      mañana: 'Mañana',
      manana: 'Mañana',
      morning: 'Mañana',
      tarde: 'Tarde',
      afternoon: 'Tarde',
      noche: 'Noche',
      night: 'Noche',
      rotativo: 'Rotativo',
      rotating: 'Rotativo'
    };
    return mapping[normalized] ?? null;
  }
}
