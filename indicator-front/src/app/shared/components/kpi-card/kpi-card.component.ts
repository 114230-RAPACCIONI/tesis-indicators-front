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

  onHover(event: MouseEvent) {
    this.kpiHover.emit(event);
  }

  onLeave(event: MouseEvent) {
    this.kpiLeave.emit(event);
  }
}
