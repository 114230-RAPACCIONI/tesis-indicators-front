import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgClass } from '@angular/common';

export interface AreaRankingItem {
  areaId: number;
  areaName: string;
  score: number;
  change: number;
  totalIndicators?: number;
  activeAlerts?: number;
  color?: string;
}

@Component({
  selector: 'app-area-ranking',
  standalone: true,
  imports: [CommonModule, NgClass],
  templateUrl: './area-ranking.component.html',
  styleUrls: ['./area-ranking.component.css']
})
export class AreaRankingComponent {
  @Input() ranking: AreaRankingItem[] = [];

  getAbsoluteValue(value: number): number {
    return Math.abs(value);
  }

  getRankingClass(index: number): string {
    if (index === 0) return 'ranking-first';
    if (index === 1) return 'ranking-second';
    if (index === 2) return 'ranking-third';
    return 'ranking-other';
  }

  getPositionClass(index: number): string {
    if (index === 0) return 'position-first';
    if (index === 1) return 'position-second';
    if (index === 2) return 'position-third';
    return 'position-other';
  }

  getAreaIcon(areaName: string): string {
    const iconMap: { [key: string]: string } = {
      'Consulta Externa': 'bi bi-clipboard-pulse',
      'UCI Neonatal': 'bi bi-building',
      'Sala de Partos': 'bi bi-heart-pulse',
      'Maternidad': 'bi bi-people',
      'Emergencias Obstétricas': 'bi bi-lightning',
      'Quirófanos': 'bi bi-scissors',
      'Laboratorio': 'bi bi-flask'
    };
    return iconMap[areaName] || 'bi bi-hospital';
  }

  getScoreClass(score: number): string {
    if (score >= 100) return 'score-excellent';
    if (score >= 80) return 'score-good';
    if (score >= 60) return 'score-warning';
    return 'score-danger';
  }
}
