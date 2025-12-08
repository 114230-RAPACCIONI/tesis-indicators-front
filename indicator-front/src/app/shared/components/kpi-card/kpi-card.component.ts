import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {RouterLink} from '@angular/router';
import {TooltipDirective} from 'ngx-bootstrap/tooltip';
import {BadgeComponent} from '../badges/badges.component';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  templateUrl: './kpi-card.component.html',
  imports: [
    CommonModule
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

  getTrendClass(trend: number | string | null | undefined): string {
    // Si trend no es un número válido, no mostrar tendencia
    if (trend === null || trend === undefined || trend === '' || (typeof trend === 'string' && trend !== 'up' && trend !== 'down')) {
      return 'trend-hidden';
    }
    
    // Si es un string 'up' o 'down', convertir a número para compatibilidad
    if (typeof trend === 'string') {
      if (trend === 'up') return 'trend-positive';
      if (trend === 'down') return 'trend-negative';
      return 'trend-hidden';
    }
    
    // Si es un número
    if (typeof trend === 'number') {
      if (trend > 0) return 'trend-positive';
      if (trend < 0) return 'trend-negative';
      return 'trend-neutral';
    }
    
    return 'trend-hidden';
  }

  getTrendIcon(trend: number | string | null | undefined): string {
    // Si trend no es válido, no mostrar icono
    if (trend === null || trend === undefined || trend === '' || (typeof trend === 'string' && trend !== 'up' && trend !== 'down')) {
      return '';
    }
    
    // Si es un string 'up' o 'down'
    if (typeof trend === 'string') {
      if (trend === 'up') return 'bi-arrow-up';
      if (trend === 'down') return 'bi-arrow-down';
      return '';
    }
    
    // Si es un número
    if (typeof trend === 'number') {
      if (trend > 0) return 'bi-arrow-up';
      if (trend < 0) return 'bi-arrow-down';
      return 'bi-arrow-right';
    }
    
    return '';
  }

  getTrendText(trend: number | string | null | undefined): string {
    // Si trend no es válido, no mostrar texto
    if (trend === null || trend === undefined || trend === '' || (typeof trend === 'string' && trend !== 'up' && trend !== 'down')) {
      return '';
    }
    
    // Si es un string 'up' o 'down', no mostrar porcentaje (no hay datos históricos)
    if (typeof trend === 'string') {
      return ''; // No mostrar porcentaje si no hay datos históricos
    }
    
    // Si es un número, mostrar el porcentaje
    if (typeof trend === 'number') {
      if (trend > 0) return `+${trend}%`;
      if (trend < 0) return `${trend}%`;
      return '0%';
    }
    
    return '';
  }

  hasTrend(trend: number | string | null | undefined): boolean {
    // Solo mostrar tendencia si es un número válido
    return typeof trend === 'number' && !isNaN(trend);
  }
}
