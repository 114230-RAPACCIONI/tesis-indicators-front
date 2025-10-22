// Enums para tipos y prioridades de notificación
export enum NotificationType {
  IndicatorAlert = 'IndicatorAlert',
  Reminder = 'Reminder',
  TargetAchieved = 'TargetAchieved',
  TargetNotMet = 'TargetNotMet',
  NewIndicator = 'NewIndicator',
  ShiftChange = 'ShiftChange',
  Maintenance = 'Maintenance',
  System = 'System'
}

export enum NotificationPriority {
  Low = 'Low',
  Normal = 'Normal',
  High = 'High',
  Urgent = 'Urgent'
}

// Interfaces para las preferencias de notificación
export interface NotificationPreferenceDto {
  id: number;
  userId: number;
  userName?: string;
  notificationType: NotificationType;
  minimumPriority: NotificationPriority;
  channel: string;
  isEnabled: boolean;
  sendEmail: boolean;
  sendPush: boolean;
  notificationStartTime?: string;
  notificationEndTime?: string;
  notificationDays?: string;
  areaId?: number;
  areaName?: string;
  indicatorId?: number;
  indicatorName?: string;
  createdDate: string;
  lastUpdatedAt?: string;
}

export interface CreateNotificationPreferenceDto {
  userId: number;
  notificationType: NotificationType;
  minimumPriority: NotificationPriority;
  channel: string;
  isEnabled: boolean;
  sendEmail: boolean;
  sendPush: boolean;
  notificationStartTime?: string;
  notificationEndTime?: string;
  notificationDays?: string;
  areaId?: number;
  indicatorId?: number;
}

export interface UpdateNotificationPreferenceDto {
  minimumPriority?: NotificationPriority;
  channel?: string;
  isEnabled?: boolean;
  sendEmail?: boolean;
  sendPush?: boolean;
  notificationStartTime?: string;
  notificationEndTime?: string;
  notificationDays?: string;
}

// Interface para respuestas del servicio
export interface NotificationPreferenceResponse {
  success: boolean;
  message: string;
  data?: NotificationPreferenceDto;
}

export interface NotificationPreferenceListResponse {
  success: boolean;
  message: string;
  data?: NotificationPreferenceDto[];
}

// Interface para filtros de preferencias
export interface NotificationPreferenceFilter {
  userId?: number;
  notificationType?: NotificationType;
  isEnabled?: boolean;
  areaId?: number;
  indicatorId?: number;
}
