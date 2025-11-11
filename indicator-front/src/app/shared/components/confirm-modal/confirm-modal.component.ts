import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ConfirmModalConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmIcon?: string;
  cancelIcon?: string;
  icon?: string;
  type?: 'danger' | 'warning' | 'info';
}

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-modal.component.html',
  styleUrls: ['./confirm-modal.component.css'],
})
export class ConfirmModalComponent {
  @Input() modalId = 'confirmDeleteModal';
  @Input() config: ConfirmModalConfig = {
    title: '¿Confirmar acción?',
    message: '¿Estás seguro de que deseas realizar esta acción?',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    confirmIcon: 'bi-check-circle',
    cancelIcon: 'bi-x-circle',
    type: 'danger'
  };

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm(): void {
    this.confirmed.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  get dialogIcon(): string {
    if (this.config.icon) {
      return this.config.icon;
    }

    switch (this.config.type) {
      case 'warning':
        return 'bi-exclamation-triangle-fill';
      case 'info':
        return 'bi-info-circle-fill';
      default:
        return 'bi-bell-fill';
    }
  }

  get iconWrapperClass(): string {
    switch (this.config.type) {
      case 'warning':
        return 'confirm-modal__icon-wrapper--warning';
      case 'info':
        return 'confirm-modal__icon-wrapper--info';
      default:
        return 'confirm-modal__icon-wrapper--danger';
    }
  }
}
