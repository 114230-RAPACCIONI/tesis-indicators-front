import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environmets/environment';
import {
  NotificationPreferenceDto,
  CreateNotificationPreferenceDto,
  UpdateNotificationPreferenceDto,
  NotificationPreferenceResponse,
  NotificationPreferenceListResponse,
  NotificationPreferenceFilter
} from '../interfaces/notification-preference.interface';

@Injectable({
  providedIn: 'root'
})
export class NotificationPreferenceService {
  private apiUrl = `${environment.indicatorApiUrl}/notificationpreference`;

  constructor(private http: HttpClient) {}

  /**
   * Obtener todas las preferencias del usuario actual
   */
  getMyPreferences(): Observable<NotificationPreferenceListResponse> {
    return this.http.get<NotificationPreferenceListResponse>(`${this.apiUrl}/my-preferences`);
  }

  /**
   * Obtener preferencia por ID
   */
  getById(id: number): Observable<NotificationPreferenceResponse> {
    return this.http.get<NotificationPreferenceResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Obtener preferencias de un usuario específico (solo admin)
   */
  getByUserId(userId: number): Observable<NotificationPreferenceListResponse> {
    return this.http.get<NotificationPreferenceListResponse>(`${this.apiUrl}/user/${userId}`);
  }

  /**
   * Crear nueva preferencia de notificación
   */
  create(dto: CreateNotificationPreferenceDto): Observable<NotificationPreferenceResponse> {
    return this.http.post<NotificationPreferenceResponse>(`${this.apiUrl}`, dto);
  }

  /**
   * Actualizar preferencia de notificación
   */
  update(id: number, dto: UpdateNotificationPreferenceDto): Observable<NotificationPreferenceResponse> {
    return this.http.put<NotificationPreferenceResponse>(`${this.apiUrl}/${id}`, dto);
  }

  /**
   * Eliminar preferencia de notificación
   */
  delete(id: number): Observable<NotificationPreferenceResponse> {
    return this.http.delete<NotificationPreferenceResponse>(`${this.apiUrl}/${id}`);
  }

  /**
   * Obtener preferencias con filtros
   */
  getWithFilters(filter: NotificationPreferenceFilter): Observable<NotificationPreferenceListResponse> {
    let params = new HttpParams();
    
    if (filter.userId) {
      params = params.set('userId', filter.userId.toString());
    }
    if (filter.notificationType) {
      params = params.set('notificationType', filter.notificationType);
    }
    if (filter.isEnabled !== undefined) {
      params = params.set('isEnabled', filter.isEnabled.toString());
    }
    if (filter.areaId) {
      params = params.set('areaId', filter.areaId.toString());
    }
    if (filter.indicatorId) {
      params = params.set('indicatorId', filter.indicatorId.toString());
    }

    return this.http.get<NotificationPreferenceListResponse>(`${this.apiUrl}`, { params });
  }

  /**
   * Crear preferencias por defecto para un usuario
   */
  createDefaultPreferences(userId: number): Observable<NotificationPreferenceListResponse> {
    const defaultPreferences: CreateNotificationPreferenceDto[] = [
      {
        userId,
        notificationType: 'IndicatorAlert' as any,
        minimumPriority: 'Normal' as any,
        channel: 'in-app',
        isEnabled: true,
        sendEmail: false,
        sendPush: true
      },
      {
        userId,
        notificationType: 'Reminder' as any,
        minimumPriority: 'Low' as any,
        channel: 'in-app',
        isEnabled: true,
        sendEmail: false,
        sendPush: true
      },
      {
        userId,
        notificationType: 'TargetAchieved' as any,
        minimumPriority: 'Normal' as any,
        channel: 'in-app',
        isEnabled: true,
        sendEmail: false,
        sendPush: true
      },
      {
        userId,
        notificationType: 'TargetNotMet' as any,
        minimumPriority: 'High' as any,
        channel: 'in-app',
        isEnabled: true,
        sendEmail: false,
        sendPush: true
      },
      {
        userId,
        notificationType: 'NewIndicator' as any,
        minimumPriority: 'Normal' as any,
        channel: 'in-app',
        isEnabled: true,
        sendEmail: false,
        sendPush: true
      },
      {
        userId,
        notificationType: 'System' as any,
        minimumPriority: 'High' as any,
        channel: 'in-app',
        isEnabled: true,
        sendEmail: false,
        sendPush: true
      }
    ];

    // Crear todas las preferencias por defecto
    const createPromises = defaultPreferences.map(pref => this.create(pref).toPromise());
    
    return new Observable(observer => {
      Promise.all(createPromises)
        .then(responses => {
          const allPreferences = responses
            .filter(response => response?.success && response.data)
            .map(response => response!.data!);
          
          observer.next({
            success: true,
            message: 'Preferencias por defecto creadas exitosamente',
            data: allPreferences
          });
          observer.complete();
        })
        .catch(error => {
          observer.error({
            success: false,
            message: 'Error al crear preferencias por defecto',
            data: undefined
          });
        });
    });
  }

  /**
   * Actualizar múltiples preferencias
   */
  updateMultiple(preferences: { id: number; dto: UpdateNotificationPreferenceDto }[]): Observable<NotificationPreferenceListResponse> {
    const updatePromises = preferences.map(({ id, dto }) => this.update(id, dto).toPromise());
    
    return new Observable(observer => {
      Promise.all(updatePromises)
        .then(responses => {
          const updatedPreferences = responses
            .filter(response => response?.success && response.data)
            .map(response => response!.data!);
          
          observer.next({
            success: true,
            message: 'Preferencias actualizadas exitosamente',
            data: updatedPreferences
          });
          observer.complete();
        })
        .catch(error => {
          observer.error({
            success: false,
            message: 'Error al actualizar preferencias',
            data: undefined
          });
        });
    });
  }

  /**
   * Obtener preferencias agrupadas por tipo
   */
  getGroupedByType(userId?: number): Observable<{ [key: string]: NotificationPreferenceDto[] }> {
    const filter: NotificationPreferenceFilter = userId ? { userId } : {};
    
    return new Observable(observer => {
      this.getWithFilters(filter).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            const grouped = response.data.reduce((acc, pref) => {
              const type = pref.notificationType;
              if (!acc[type]) {
                acc[type] = [];
              }
              acc[type].push(pref);
              return acc;
            }, {} as { [key: string]: NotificationPreferenceDto[] });
            
            observer.next(grouped);
          } else {
            observer.next({});
          }
          observer.complete();
        },
        error: (error) => {
          console.error('Error getting grouped preferences:', error);
          observer.next({});
          observer.complete();
        }
      });
    });
  }
}
