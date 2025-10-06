import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface CriticalIndicatorData {
  id: number;
  name: string;
  value: number;
  target: number;
  status: 'Critical' | 'Warning' | 'Good';
  priority: 'High' | 'Medium' | 'Low';
  areaName?: string;
  unit?: string;
}

@Component({
  selector: 'app-critical-indicators',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './critical-indicators.component.html',
  styleUrls: ['./critical-indicators.component.css']
})
export class CriticalIndicatorsComponent {
  @Input() indicators: CriticalIndicatorData[] = [];
  @Input() loading = false;
  @Input() maxIndicators = 5;

  get statusColor(): { [key: string]: string } {
    return {
      'Critical': '#dc3545',
      'Warning': '#fd7e14',
      'Good': '#28a745'
    };
  }

  get statusIcon(): { [key: string]: string } {
    return {
      'Critical': 'bi-exclamation-triangle-fill',
      'Warning': 'bi-exclamation-circle-fill',
      'Good': 'bi-check-circle-fill'
    };
  }

  get priorityColor(): { [key: string]: string } {
    return {
      'High': '#dc3545',
      'Medium': '#ffc107',
      'Low': '#17a2b8'
    };
  }

  get displayedIndicators(): CriticalIndicatorData[] {
    return this.indicators.slice(0, this.maxIndicators);
  }

  get hasMoreIndicators(): boolean {
    return this.indicators.length > this.maxIndicators;
  }

  getRemainingCount(): number {
    return this.indicators.length - this.maxIndicators;
  }

  getPercentage(value: number, target: number): number {
    return target > 0 ? (value / target) * 100 : 0;
  }

  getPercentageColor(percentage: number): string {
    if (percentage >= 90) return '#28a745';
    if (percentage >= 75) return '#ffc107';
    return '#dc3545';
  }

  getProgressWidth(value: number, target: number): number {
    const percentage = this.getPercentage(value, target);
    return Math.min(percentage, 100);
  }

  getProgressColor(value: number, target: number): string {
    const percentage = this.getPercentage(value, target);
    return this.getPercentageColor(percentage);
  }
}
