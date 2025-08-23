import { Component, Input, Output, EventEmitter } from '@angular/core';
import {RouterLink} from '@angular/router';
import {TooltipDirective} from 'ngx-bootstrap/tooltip';
import {BadgeComponent} from '../badges/badges.component';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  templateUrl: './kpi-card.component.html',
  imports: [
    RouterLink,
    TooltipDirective,
    BadgeComponent
  ],
  styleUrls: ['./kpi-card.component.css']
})
export class KpiCardComponent {
  @Input() kpi: any;
  @Output() kpiHover = new EventEmitter<MouseEvent>();
  @Output() kpiLeave = new EventEmitter<MouseEvent>();

  private pastelColors = [
    'pastel-blue', 'pastel-green', 'pastel-pink', 
    'pastel-yellow', 'pastel-purple', 'pastel-coral'
  ];

  onHover(event: MouseEvent) {
    this.kpiHover.emit(event);
  }

  onLeave(event: MouseEvent) {
    this.kpiLeave.emit(event);
  }

  getKpiColorClass(kpi: any): string {
    if (!kpi) return 'pastel-blue';
    
    // Usar el ID del KPI para asignar un color consistente
    const colorIndex = (kpi.id || 0) % this.pastelColors.length;
    return this.pastelColors[colorIndex];
  }

  getTrendClass(trend: number): string {
    if (trend > 0) return 'trend-positive';
    if (trend < 0) return 'trend-negative';
    return 'trend-neutral';
  }

  getTrendIcon(trend: number): string {
    if (trend > 0) return 'bi-arrow-up';
    if (trend < 0) return 'bi-arrow-down';
    return 'bi-arrow-right';
  }

  getTrendText(trend: number): string {
    if (trend > 0) return `+${trend}%`;
    if (trend < 0) return `${trend}%`;
    return '0%';
  }
}
