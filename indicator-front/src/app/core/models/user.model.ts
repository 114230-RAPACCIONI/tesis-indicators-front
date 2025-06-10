import {RoleDto} from './role.model';
import {AreaDto} from './area.model';
import {BaseModel} from './base.model';
import {UserAreaDto} from './userArea.model';
import {DocumentsType, Gender, Shift} from './enum.model';

// DTO PRINCIPAL DEL USUARIO
export interface UserDto extends BaseModel {
  id: number;
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dni?: string;
  isActive: boolean;
  gender?: Gender;
  birthDate?: string;
  documentType?: DocumentType;
  cuil?: string;
  hireDate?: string;
  terminationDate?: string;
  professionalLicense?: string;
  shift?: Shift;
  entryTime?: string;
  exitTime?: string;
  address?: string;
  profilePicturePath?: string;
  role: RoleDto;
  userAreas: UserAreaDto[];
}

// DTO PARA CREAR EL USUARIO
export interface CreateUserDto {
  username: string;
  name: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dni?: string;
  gender?: Gender;
  birthDate?: string;
  documentType?: DocumentType;
  cuil?: string;
  hireDate: string;
  professionalLicense?: string;
  shift?: Shift;
  entryTime?: string;
  exitTime?: string;
  address?: string;
  roleId: number;
  areaIds?: number[];
}

// DTO PARA ACTUALIZAR EL USUARIO
export interface UpdateUserDto extends Partial<CreateUserDto> {
  id: number;
  isActive?: boolean;
  terminationDate?: string;
  profilePicturePath?: string;
}

// DTO PARA REGISTRAR EL USUARIO REQUEST
export interface CreateActivationRequestDto {
  name: string;
  lastName: string;
  email: string;
  roleId: number;
  areaId: number;
}

//DTO PARA REGISTRAR EL USUARIO RESPONSE
export interface CreateActivationResponseDto {
  name: string;
  lastName: string;
  email: string;
  role: RoleDto;
  area: AreaDto;
}

// DTO PARA CONTINUAR EL REGISTRO DEL USUARIO
export interface CompleteActivationRequestDto {
  token: string;
  newPassword: string;
  username: string;
  phoneNumber: string;
  dni: string;
  gender: Gender;
  birthDate?: string;
  documentType: DocumentsType;
  cuil: string;
  professionalLicense: string;
  shift: Shift;
  entryTime: string;
  exitTime: string;
  address: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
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
  static getGenderName(gender?: Gender): string | null {
    if (gender === undefined || gender === null) return null;
    switch (gender) {
      case Gender.MALE:
        return 'Masculino';
      case Gender.FEMALE:
        return 'Femenino';
      case Gender.OTHER:
        return 'Otro';
      default:
        return null;
    }
  }

  static getDocumentTypeName(docType?: DocumentsType): string | null {
    if (docType === undefined || docType === null) return null;
    switch (docType) {
      case DocumentsType.DNI:
        return 'DNI';
      case DocumentsType.PASAPORTE:
        return 'Pasaporte';
      case DocumentsType.OTRO:
        return 'Documento Extranjero';
      default:
        return null;
    }
  }

  static getShiftName(shift?: Shift): string | null {
    if (shift === undefined || shift === null) return null;
    switch (shift) {
      case Shift.MAÑANA:
        return 'Mañana';
      case Shift.TARDE:
        return 'Tarde';
      case Shift.NOCHE:
        return 'Noche';
      case Shift.ROTATIVO:
        return 'Rotativo';
      default:
        return null;
    }
  }
}
