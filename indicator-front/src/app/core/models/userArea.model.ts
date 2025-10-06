import {AreaDto} from './area.model';

export interface UserAreaDto {
  id: number;
  userId: number;
  areaId: number;
  assignedAt: string;
  area: AreaDto;
}
