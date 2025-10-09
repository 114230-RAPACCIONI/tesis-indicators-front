import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface SummaryMetric {
  label: string;
  value: string | number;
  icon: string;
  color: string;
  trend?: number;
}

@Component({
  selector: 'app-summary-metrics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './summary-metrics.component.html',
  styleUrls: ['./summary-metrics.component.css']
})
export class SummaryMetricsComponent {
  @Input() metrics: SummaryMetric[] = [];
}
