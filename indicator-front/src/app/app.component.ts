import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import {RouterOutlet} from '@angular/router';
import { SignalRService } from './core/services/signalr.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly signalRService = inject(SignalRService);
  private readonly authService = inject(AuthService);
  
  title = 'indicator-front';

  ngOnInit(): void {
    this.initializeSignalR();
  }

  ngOnDestroy(): void {
    this.signalRService.stopConnection();
  }

  private async initializeSignalR(): Promise<void> {
    if (this.authService.isAuthenticated()) {
      try {
        await this.signalRService.startConnection();
      } catch (error) {
        console.error('Error initializing SignalR in app component:', error);
      }
    }
  }
}
