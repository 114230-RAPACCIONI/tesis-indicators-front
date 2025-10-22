export interface Reminder {
  id: number;
  title: string;
  message: string;
  scheduledDate: string;
  isActive: boolean;
  isCompleted: boolean;
  userId: number;
  areaId?: number;
  indicatorId?: number;
  frequency?: ReminderFrequency;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface CreateReminderRequest {
  title: string;
  message: string;
  scheduledDate: string;
  areaId?: number;
  indicatorId?: number;
  frequency?: ReminderFrequency;
}

export interface UpdateReminderRequest {
  title?: string;
  message?: string;
  scheduledDate?: string;
  areaId?: number;
  indicatorId?: number;
  frequency?: ReminderFrequency;
  isActive?: boolean;
}

export interface ReminderResponse {
  data: Reminder[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface ReminderFilter {
  search?: string;
  isActive?: boolean;
  isCompleted?: boolean;
  areaId?: number;
  indicatorId?: number;
  frequency?: ReminderFrequency;
  dateFrom?: string;
  dateTo?: string;
}

export enum ReminderFrequency {
  Once = 'Once',
  Daily = 'Daily',
  Weekly = 'Weekly',
  Monthly = 'Monthly'
}

export interface ReminderStats {
  total: number;
  active: number;
  completed: number;
  overdue: number;
  upcoming: number;
}
