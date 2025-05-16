export interface AreaDto {
  id?: number;
  name: string;
  description: string;
}

export interface AreaCreateDto {
  name: string;
  description: string;
}

export interface AreaUpdateDto {
  name: string;
  description: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
