// toast-global.component.ts
import { Component, inject, TemplateRef } from '@angular/core';
import { NgbToastModule } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'ngbd-toast-global',
  standalone: true,
  imports: [NgbToastModule, CommonModule],
  templateUrl: './toast-global.component.html',
  styleUrls: ['./toast-global.component.css']
})
export class NgbdToastGlobalComponent {
  toastService = inject(ToastService);

  isTemplate(toast: Toast): boolean {
    return toast.textOrTpl instanceof TemplateRef;
  }
}
