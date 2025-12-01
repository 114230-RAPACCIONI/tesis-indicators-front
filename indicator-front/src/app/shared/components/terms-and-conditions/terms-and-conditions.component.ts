import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-terms-and-conditions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './terms-and-conditions.component.html',
  styleUrls: ['./terms-and-conditions.component.css']
})
export class TermsAndConditionsComponent {
  currentDate = new Date().toLocaleDateString('es-AR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  constructor(private location: Location, private router: Router) {}

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  goToFaq(): void {
    this.router.navigate(['/faq']);
  }

  goBack(): void {
    this.location.back();
  }
}
