import { Component, Input, Output, EventEmitter } from '@angular/core';
import {RouterLink} from '@angular/router';
import {TooltipDirective} from 'ngx-bootstrap/tooltip';
import {BadgeComponent} from '../badges/badges.component';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  template: `
    <div class="kpi-card card h-100 border-0 shadow-sm animate__animated animate__fadeIn"
         [style.background-color]="kpi.color"
         tabindex="0"
         [attr.aria-label]="kpi.title + ': ' + kpi.value"
         [routerLink]="kpi.navigationRoute"
         style="cursor: pointer; transition: transform 0.2s ease-in-out;"
         (mouseenter)="onHover($event)"
         (mouseleave)="onLeave($event)">
      <div class="card-body d-flex flex-column p-4">
        <div class="d-flex justify-content-between align-items-start mb-2">
          <div class="d-flex align-items-center gap-2 flex-grow-1">
            <i class="bi {{kpi.icon}} kpi-icon"></i>
            <h6 class="kpi-title mb-0">{{ kpi.title }}</h6>
            <button class="btn btn-link p-0 ms-1"
                    [tooltip]="kpi.help"
                    placement="top"
                    tabindex="0"
                    [attr.aria-label]="'Ayuda sobre ' + kpi.title"
                    (click)="$event.stopPropagation()">
              <i class="bi bi-info-circle text-primary"></i>
            </button>
          </div>
          <app-badge type="success" size="small" [animated]="true">
            <i class="fas fa-arrow-up me-1"></i>{{ kpi.trend }}
          </app-badge>
        </div>
        <h2 class="kpi-value mb-0">{{ kpi.value }}</h2>
        @if (kpi.navigationRoute) {
          <ng-container>
            <div class="mt-auto pt-2">
              <small class="text-muted d-flex align-items-center">
                <i class="bi bi-arrow-right me-1"></i>
                Ver detalles
              </small>
            </div>
          </ng-container>
        }
      </div>
    </div>
  `,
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

  onHover(event: MouseEvent) {
    this.kpiHover.emit(event);
  }

  onLeave(event: MouseEvent) {
    this.kpiLeave.emit(event);
  }
}
