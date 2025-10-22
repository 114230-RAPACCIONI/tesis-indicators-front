export interface NotificationAnalytics {
  totalNotifications: number;
  readNotifications: number;
  unreadNotifications: number;
  readRate: number;
  notificationsByType: NotificationTypeStats[];
  notificationsByPriority: NotificationPriorityStats[];
  notificationsByDate: NotificationDateStats[];
  notificationsByUser: NotificationUserStats[];
  notificationsByArea: NotificationAreaStats[];
  engagementMetrics: EngagementMetrics;
  timeRange: {
    from: string;
    to: string;
  };
}

export interface NotificationTypeStats {
  type: string;
  count: number;
  percentage: number;
  readCount: number;
  unreadCount: number;
  readRate: number;
}

export interface NotificationPriorityStats {
  priority: string;
  count: number;
  percentage: number;
  readCount: number;
  unreadCount: number;
  readRate: number;
}

export interface NotificationDateStats {
  date: string;
  count: number;
  readCount: number;
  unreadCount: number;
  readRate: number;
}

export interface NotificationUserStats {
  userId: number;
  userName: string;
  totalNotifications: number;
  readNotifications: number;
  unreadNotifications: number;
  readRate: number;
}

export interface NotificationAreaStats {
  areaId: number;
  areaName: string;
  totalNotifications: number;
  readNotifications: number;
  unreadNotifications: number;
  readRate: number;
}

export interface EngagementMetrics {
  averageReadTime: number; // en minutos
  peakNotificationHour: number;
  mostActiveDay: string;
  responseRate: number; // porcentaje
  clickThroughRate: number; // porcentaje
}

export interface AnalyticsFilter {
  dateFrom?: string;
  dateTo?: string;
  type?: string;
  priority?: string;
  areaId?: number;
  userId?: number;
  groupBy?: 'day' | 'week' | 'month';
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
}

export interface AnalyticsResponse {
  success: boolean;
  data: NotificationAnalytics;
  message?: string;
}
