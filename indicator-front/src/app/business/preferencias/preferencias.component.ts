import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-preferencias',
  standalone: true,
  imports: [CommonModule],
  templateUrl:'preferencias.component.html',
  styleUrls: ['preferencias.component.css']
})
export class PreferenciasComponent {
  constructor() {}
}
