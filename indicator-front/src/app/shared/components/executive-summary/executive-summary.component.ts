import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ExecutiveSummaryData {
  totalIndicators: number;
  criticalIndicators: number;
  overallPerformance: number;
  topPerformers: string[];
  areasOfConcern: string[];
  recommendations: string[];
}

@Component({
  selector: 'app-executive-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './executive-summary.component.html',
  styleUrls: ['./executive-summary.component.css']
})
export class ExecutiveSummaryComponent {
  @Input() data: ExecutiveSummaryData | null = null;
  @Input() loading = false;

  get performanceColor(): string {
    if (!this.data) return '#6c757d';
    const performance = this.data.overallPerformance;
    if (performance >= 90) return '#28a745';
    if (performance >= 75) return '#ffc107';
    return '#dc3545';
  }

  get performanceIcon(): string {
    if (!this.data) return 'bi-dash-circle';
    const performance = this.data.overallPerformance;
    if (performance >= 90) return 'bi-arrow-up-circle-fill';
    if (performance >= 75) return 'bi-arrow-right-circle-fill';
    return 'bi-arrow-down-circle-fill';
  }
}
