import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface RecentActivityData {
  id: number;
  indicatorName: string;
  areaName: string;
  value: number;
  unit: string;
  recordDate: string;
  userName?: string;
}

@Component({
  selector: 'app-recent-activity',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './recent-activity.component.html',
  styleUrls: ['./recent-activity.component.css']
})
export class RecentActivityComponent {
  @Input() activities: RecentActivityData[] = [];
  @Input() loading = false;
  @Input() maxActivities = 10;

  get displayedActivities(): RecentActivityData[] {
    return this.activities.slice(0, this.maxActivities);
  }

  get hasMoreActivities(): boolean {
    return this.activities.length > this.maxActivities;
  }

  getRemainingCount(): number {
    return this.activities.length - this.maxActivities;
  }

  getTimeAgo(date: string): string {
    const now = new Date();
    const recordDate = new Date(date);
    const diffInMinutes = Math.floor((now.getTime() - recordDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Ahora mismo';
    if (diffInMinutes < 60) return `Hace ${diffInMinutes} min`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `Hace ${diffInHours}h`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `Hace ${diffInDays}d`;
    
    return recordDate.toLocaleDateString('es-ES');
  }

  getActivityIcon(activity: RecentActivityData): string {
    // Lógica simple basada en el valor del indicador
    if (activity.value > 90) return 'bi-arrow-up-circle-fill text-success';
    if (activity.value > 75) return 'bi-arrow-right-circle-fill text-warning';
    return 'bi-arrow-down-circle-fill text-danger';
  }
}
