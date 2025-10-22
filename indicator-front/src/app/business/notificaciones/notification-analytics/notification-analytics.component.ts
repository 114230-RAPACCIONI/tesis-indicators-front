import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';

import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../core/services/toast.service';
import { LoadingService } from '../../../core/services/loading.service';
import { 
  NotificationAnalytics, 
  AnalyticsFilter, 
  ChartData, 
  ChartDataset,
  NotificationTypeStats,
  NotificationPriorityStats,
  NotificationDateStats,
  NotificationUserStats,
  NotificationAreaStats,
  EngagementMetrics
} from '../../../core/interfaces/notification-analytics.interface';

@Component({
  selector: 'app-notification-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './notification-analytics.component.html',
  styleUrls: ['./notification-analytics.component.css']
})
export class NotificationAnalyticsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // Datos
  analytics: NotificationAnalytics | null = null;
  loading = false;

  // Filtros
  filters: AnalyticsFilter = {
    dateFrom: this.getDateString(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)), // Últimos 30 días
    dateTo: this.getDateString(new Date()),
    groupBy: 'day'
  };

  // Opciones de filtros
  groupByOptions = [
    { value: 'day', label: 'Por Día' },
    { value: 'week', label: 'Por Semana' },
    { value: 'month', label: 'Por Mes' }
  ];

  // Datos para gráficos
  typeChartData: ChartData | null = null;
  priorityChartData: ChartData | null = null;
  dateChartData: ChartData | null = null;
  userChartData: ChartData | null = null;
  areaChartData: ChartData | null = null;

  constructor(
    private notificationService: NotificationService,
    private toastService: ToastService,
    private loadingService: LoadingService
  ) {}

  ngOnInit(): void {
    this.loadAnalytics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ===== CARGA DE DATOS =====

  async loadAnalytics(): Promise<void> {
    this.loading = true;
    this.loadingService.show('Cargando analytics de notificaciones...');

    try {
      const response = await this.notificationService.getNotificationAnalytics(this.filters).toPromise();
      
      if (response && response.data) {
        this.analytics = response.data;
        this.generateChartData();
      }
    } catch (error) {
      console.error('Error cargando analytics:', error);
      this.toastService.showError('Error al cargar los analytics de notificaciones');
    } finally {
      this.loading = false;
      this.loadingService.hide();
    }
  }

  // ===== GENERACIÓN DE DATOS PARA GRÁFICOS =====

  generateChartData(): void {
    if (!this.analytics) return;

    this.generateTypeChartData();
    this.generatePriorityChartData();
    this.generateDateChartData();
    this.generateUserChartData();
    this.generateAreaChartData();
  }

  generateTypeChartData(): void {
    if (!this.analytics?.notificationsByType) return;

    const labels = this.analytics.notificationsByType.map(item => this.getTypeDisplayName(item.type));
    const data = this.analytics.notificationsByType.map(item => item.count);
    const colors = this.getTypeColors();

    this.typeChartData = {
      labels,
      datasets: [{
        label: 'Notificaciones por Tipo',
        data,
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 1
      }]
    };
  }

  generatePriorityChartData(): void {
    if (!this.analytics?.notificationsByPriority) return;

    const labels = this.analytics.notificationsByPriority.map(item => this.getPriorityDisplayName(item.priority));
    const data = this.analytics.notificationsByPriority.map(item => item.count);
    const colors = this.getPriorityColors();

    this.priorityChartData = {
      labels,
      datasets: [{
        label: 'Notificaciones por Prioridad',
        data,
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 1
      }]
    };
  }

  generateDateChartData(): void {
    if (!this.analytics?.notificationsByDate) return;

    const labels = this.analytics.notificationsByDate.map(item => this.formatDateForChart(item.date));
    const readData = this.analytics.notificationsByDate.map(item => item.readCount);
    const unreadData = this.analytics.notificationsByDate.map(item => item.unreadCount);

    this.dateChartData = {
      labels,
      datasets: [
        {
          label: 'Leídas',
          data: readData,
          backgroundColor: '#28a745',
          borderColor: '#28a745',
          borderWidth: 1
        },
        {
          label: 'No Leídas',
          data: unreadData,
          backgroundColor: '#ffc107',
          borderColor: '#ffc107',
          borderWidth: 1
        }
      ]
    };
  }

  generateUserChartData(): void {
    if (!this.analytics?.notificationsByUser) return;

    // Mostrar solo los top 10 usuarios
    const topUsers = this.analytics.notificationsByUser
      .sort((a, b) => b.totalNotifications - a.totalNotifications)
      .slice(0, 10);

    const labels = topUsers.map(item => item.userName);
    const data = topUsers.map(item => item.totalNotifications);

    this.userChartData = {
      labels,
      datasets: [{
        label: 'Notificaciones por Usuario',
        data,
        backgroundColor: '#007bff',
        borderColor: '#007bff',
        borderWidth: 1
      }]
    };
  }

  generateAreaChartData(): void {
    if (!this.analytics?.notificationsByArea) return;

    const labels = this.analytics.notificationsByArea.map(item => item.areaName);
    const data = this.analytics.notificationsByArea.map(item => item.totalNotifications);
    const colors = this.getAreaColors(this.analytics.notificationsByArea.length);

    this.areaChartData = {
      labels,
      datasets: [{
        label: 'Notificaciones por Área',
        data,
        backgroundColor: colors,
        borderColor: colors,
        borderWidth: 1
      }]
    };
  }

  // ===== FILTROS =====

  applyFilters(): void {
    this.loadAnalytics();
  }

  clearFilters(): void {
    this.filters = {
      dateFrom: this.getDateString(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)),
      dateTo: this.getDateString(new Date()),
      groupBy: 'day'
    };
    this.loadAnalytics();
  }

  setDateRange(days: number): void {
    const today = new Date();
    const fromDate = new Date(today.getTime() - days * 24 * 60 * 60 * 1000);
    
    this.filters.dateFrom = this.getDateString(fromDate);
    this.filters.dateTo = this.getDateString(today);
    this.loadAnalytics();
  }

  // ===== UTILIDADES =====

  private getDateString(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  formatDateForChart(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { 
      month: 'short', 
      day: 'numeric' 
    });
  }

  getTypeDisplayName(type: string): string {
    const types: { [key: string]: string } = {
      'Alert': 'Alerta',
      'Achievement': 'Logro',
      'Reminder': 'Recordatorio',
      'System': 'Sistema',
      'IndicatorAlert': 'Alerta de Indicador',
      'TargetAchieved': 'Meta Alcanzada'
    };
    return types[type] || type;
  }

  getPriorityDisplayName(priority: string): string {
    const priorities: { [key: string]: string } = {
      'Low': 'Baja',
      'Normal': 'Normal',
      'High': 'Alta',
      'Critical': 'Crítica'
    };
    return priorities[priority] || priority;
  }

  getTypeColors(): string[] {
    return [
      '#dc3545', // Alert - Rojo
      '#28a745', // Achievement - Verde
      '#17a2b8', // Reminder - Azul
      '#6c757d', // System - Gris
      '#ffc107', // IndicatorAlert - Amarillo
      '#20c997'  // TargetAchieved - Verde azulado
    ];
  }

  getPriorityColors(): string[] {
    return [
      '#6c757d', // Low - Gris
      '#007bff', // Normal - Azul
      '#ffc107', // High - Amarillo
      '#dc3545'  // Critical - Rojo
    ];
  }

  getAreaColors(count: number): string[] {
    const colors = [
      '#007bff', '#28a745', '#ffc107', '#dc3545', '#17a2b8',
      '#6f42c1', '#e83e8c', '#fd7e14', '#20c997', '#6c757d'
    ];
    
    const result: string[] = [];
    for (let i = 0; i < count; i++) {
      result.push(colors[i % colors.length]);
    }
    return result;
  }

  formatPercentage(value: number): string {
    return `${value.toFixed(1)}%`;
  }

  formatNumber(value: number): string {
    return value.toLocaleString('es-ES');
  }

  formatTime(minutes: number): string {
    if (minutes < 60) {
      return `${Math.round(minutes)} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = Math.round(minutes % 60);
      return `${hours}h ${remainingMinutes}min`;
    }
  }

  // ===== COMPUTED PROPERTIES =====

  get hasData(): boolean {
    return this.analytics !== null && this.analytics.totalNotifications > 0;
  }

  get readRate(): number {
    return this.analytics?.readRate || 0;
  }

  get totalNotifications(): number {
    return this.analytics?.totalNotifications || 0;
  }

  get readNotifications(): number {
    return this.analytics?.readNotifications || 0;
  }

  get unreadNotifications(): number {
    return this.analytics?.unreadNotifications || 0;
  }

  get engagementMetrics(): EngagementMetrics | null {
    return this.analytics?.engagementMetrics || null;
  }

  get topNotificationType(): NotificationTypeStats | null {
    if (!this.analytics?.notificationsByType || this.analytics.notificationsByType.length === 0) {
      return null;
    }
    return this.analytics.notificationsByType.reduce((prev, current) => 
      (prev.count > current.count) ? prev : current
    );
  }

  get topPriority(): NotificationPriorityStats | null {
    if (!this.analytics?.notificationsByPriority || this.analytics.notificationsByPriority.length === 0) {
      return null;
    }
    return this.analytics.notificationsByPriority.reduce((prev, current) => 
      (prev.count > current.count) ? prev : current
    );
  }

  get mostActiveUser(): NotificationUserStats | null {
    if (!this.analytics?.notificationsByUser || this.analytics.notificationsByUser.length === 0) {
      return null;
    }
    return this.analytics.notificationsByUser.reduce((prev, current) => 
      (prev.totalNotifications > current.totalNotifications) ? prev : current
    );
  }

  get mostActiveArea(): NotificationAreaStats | null {
    if (!this.analytics?.notificationsByArea || this.analytics.notificationsByArea.length === 0) {
      return null;
    }
    return this.analytics.notificationsByArea.reduce((prev, current) => 
      (prev.totalNotifications > current.totalNotifications) ? prev : current
    );
  }
}
