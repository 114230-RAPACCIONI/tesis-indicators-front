import { Injectable, TemplateRef } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ToastOptions {
  classname?: string;
  delay?: number;
  type?: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  autoClose?: boolean;
}

export interface Toast {
  id: string;
  textOrTpl: string | TemplateRef<any>;
  classname?: string;
  delay?: number;
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  autoClose: boolean;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  toasts$ = this.toastsSubject.asObservable();

  get toasts(): Toast[] {
    return this.toastsSubject.value;
  }

  show(textOrTpl: string | TemplateRef<any>, options: ToastOptions = {}) {
    const toast: Toast = {
      id: this.generateId(),
      textOrTpl,
      classname: this.getClassName(options.type || 'info'),
      delay: options.delay || 5000,
      type: options.type || 'info',
      title: options.title,
      autoClose: options.autoClose !== false,
      timestamp: new Date()
    };

    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next([...currentToasts, toast]);

    if (toast.autoClose && toast.delay) {
      setTimeout(() => {
        this.remove(toast);
      }, toast.delay);
    }
  }

  success(message: string, title?: string, options: ToastOptions = {}) {
    this.show(message, { 
      ...options, 
      type: 'success', 
      title: title || undefined, // Solo mostrar título si se proporciona explícitamente
      delay: options.delay || 3000,
      autoClose: options.autoClose !== false
    });
  }

  error(message: string, title?: string, options: ToastOptions = {}) {
    this.show(message, { 
      ...options, 
      type: 'error', 
      title,
      delay: options.delay || 5000,
      autoClose: options.autoClose !== false
    });
  }

  warning(message: string, title?: string, options: ToastOptions = {}) {
    this.show(message, { 
      ...options, 
      type: 'warning', 
      title,
      delay: options.delay || 4000,
      autoClose: options.autoClose !== false
    });
  }

  info(message: string, title?: string, options: ToastOptions = {}) {
    this.show(message, { 
      ...options, 
      type: 'info', 
      title,
      delay: options.delay || 4000,
      autoClose: options.autoClose !== false
    });
  }

  // Métodos de conveniencia para compatibilidad
  showSuccess(message: string, title?: string, options: ToastOptions = {}) {
    this.success(message, title, options);
  }

  showError(message: string, title?: string, options: ToastOptions = {}) {
    this.error(message, title, options);
  }

  remove(toast: Toast) {
    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next(currentToasts.filter(t => t.id !== toast.id));
  }

  clear() {
    this.toastsSubject.next([]);
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  private getClassName(type: 'success' | 'error' | 'warning' | 'info'): string {
    switch (type) {
      case 'success':
        return 'bg-success text-white';
      case 'error':
        return 'bg-danger text-white';
      case 'warning':
        return 'bg-warning text-dark';
      case 'info':
        return 'bg-info text-white';
      default:
        return 'bg-info text-white';
    }
  }
}
