import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface AlertData {
  id: number;
  indicatorName: string;
  message: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  date: string;
  areaName?: string;
}

@Component({
  selector: 'app-alerts-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alerts-panel.component.html',
  styleUrls: ['./alerts-panel.component.css']
})
export class AlertsPanelComponent {
  @Input() alerts: AlertData[] = [];
  @Input() loading = false;
  @Input() maxAlerts = 5;

  get severityIcon(): { [key: string]: string } {
    return {
      'Critical': 'bi-exclamation-triangle-fill',
      'High': 'bi-exclamation-circle-fill',
      'Medium': 'bi-info-circle-fill',
      'Low': 'bi-info-circle'
    };
  }

  get severityColor(): { [key: string]: string } {
    return {
      'Critical': '#dc3545',
      'High': '#fd7e14',
      'Medium': '#ffc107',
      'Low': '#17a2b8'
    };
  }

  get severityBgColor(): { [key: string]: string } {
    return {
      'Critical': 'bg-danger',
      'High': 'bg-warning',
      'Medium': 'bg-info',
      'Low': 'bg-primary'
    };
  }

  get displayedAlerts(): AlertData[] {
    return this.alerts.slice(0, this.maxAlerts);
  }

  get hasMoreAlerts(): boolean {
    return this.alerts.length > this.maxAlerts;
  }

  getRemainingCount(): number {
    return this.alerts.length - this.maxAlerts;
  }
}
