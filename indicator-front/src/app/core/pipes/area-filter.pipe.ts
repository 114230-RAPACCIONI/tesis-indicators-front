import { Pipe, PipeTransform, inject } from '@angular/core';
import { AuthorizationService } from '../services/authorization.service';
import { AreaDto } from '../models/area.model';
import { UserDto } from '../models/user.model';
import { IndicatorRecordDto } from '../models/indicatorRecord.model';

@Pipe({
  name: 'areaFilter',
  standalone: true
})
export class AreaFilterPipe implements PipeTransform {
  private readonly authService = inject(AuthorizationService);

  transform<T extends { areaId?: number; area?: AreaDto }>(items: T[]): T[] {
    if (!items || items.length === 0) {
      return items;
    }

    return this.authService.filterByUserAreas(items);
  }
}

@Pipe({
  name: 'indicatorAreaFilter',
  standalone: true
})
export class IndicatorAreaFilterPipe implements PipeTransform {
  private readonly authService = inject(AuthorizationService);

  transform<T extends { areaId?: number; area?: AreaDto }>(indicators: T[]): T[] {
    if (!indicators || indicators.length === 0) {
      return indicators;
    }

    return this.authService.filterIndicatorsByUserAreas(indicators);
  }
}

@Pipe({
  name: 'recordAreaFilter',
  standalone: true
})
export class RecordAreaFilterPipe implements PipeTransform {
  private readonly authService = inject(AuthorizationService);

  transform(records: IndicatorRecordDto[]): IndicatorRecordDto[] {
    if (!records || records.length === 0) {
      return records;
    }

    return this.authService.filterIndicatorRecordsByUserAreas(records);
  }
}

@Pipe({
  name: 'userFilter',
  standalone: true
})
export class UserFilterPipe implements PipeTransform {
  private readonly authService = inject(AuthorizationService);

  transform(users: UserDto[]): UserDto[] {
    if (!users || users.length === 0) {
      return users;
    }

    // Si es admin, ve todos los usuarios
    if (this.authService.isAdmin()) {
      return users;
    }

    // Si es gestor, ve usuarios de sus áreas
    if (this.authService.isGestor()) {
      const userAreaIds = this.authService.getUserAreaIds();
      return users.filter(user => {
        const userAreas = user.userAreas?.map(ua => ua.area.id) || [];
        return userAreas.some(areaId => userAreaIds.includes(areaId));
      });
    }

    // Si es usuario regular, solo ve su propio perfil
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      return users.filter(user => user.id === currentUser.id);
    }

    return [];
  }
} 