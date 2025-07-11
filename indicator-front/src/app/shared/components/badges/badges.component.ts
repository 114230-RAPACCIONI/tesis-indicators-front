import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeType = 'success' | 'warning' | 'error' | 'info' | 'inactive' | 'primary' | 'secondary' | 'accent';
export type BadgeSize = 'small' | 'normal' | 'large';
export type BadgeVariant = 'filled' | 'outline';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span 
      class="badge"
      [class]="badgeClasses"
      [attr.aria-label]="ariaLabel">
      <svg *ngIf="icon" [innerHTML]="icon" class="badge-icon"></svg>
      <ng-content></ng-content>
    </span>
  `,
  styleUrls: ['./badges.component.css']
})
export class BadgeComponent {
  @Input() type: BadgeType = 'info';
  @Input() size: BadgeSize = 'normal';
  @Input() variant: BadgeVariant = 'filled';
  @Input() icon?: string;
  @Input() ariaLabel?: string;
  @Input() animated = false;

  get badgeClasses(): string {
    const classes = ['badge'];
    
    // Tipo de badge
    if (this.type) {
      classes.push(`badge--${this.type}`);
    }
    
    // Tamaño
    if (this.size !== 'normal') {
      classes.push(`badge--${this.size}`);
    }
    
    // Variante
    if (this.variant === 'outline') {
      classes.push('badge--outline');
    }
    
    // Icono
    if (this.icon) {
      classes.push('badge--with-icon');
    }
    
    // Animación
    if (this.animated) {
      classes.push('badge--animated');
    }
    
    return classes.join(' ');
  }
} 