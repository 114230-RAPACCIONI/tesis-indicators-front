// dashboard.component.ts
import {AfterViewInit, Component} from '@angular/core';
import {Chart, registerables} from 'chart.js';
import {NgOptimizedImage} from '@angular/common';
Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  imports: [
    NgOptimizedImage
  ],
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements AfterViewInit {

  cards = [
    {
      title: 'Usuarios',
      subtitle: 'Activos hoy',
      text: '123',
      increment: '15%',
      color: 'lavender',
      textColor: '#4b4ca3',
      icon: 'users'
    },
    {
      title: 'Indicadores',
      subtitle: 'Cargados este mes',
      text: '45',
      increment: '3%',
      color: '#fff3cd',
      textColor: '#856404',
      icon: 'chart-bar'
    },
    {
      title: 'Áreas',
      subtitle: 'Monitoreadas',
      text: '12',
      increment: '5%',
      color: '#d1ecf1',
      textColor: '#0c5460',
      icon: 'building'
    }
  ];

  weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  calendarDays: Array<{
    day: number;
    date: Date;
    currentMonth: boolean;
    isToday: boolean;
    hasEvent: boolean;
  }> = [];
  currentDate = new Date();
  displayMonth = '';
  selectedDate: Date | null = null;
  events = [
    { date: new Date(2024, 8, 14), title: 'Reunión directiva' },
    { date: new Date(2024, 8, 21), title: 'Revisión de KPIs' },
    { date: new Date(2024, 8, 22), title: 'Capacitación' },
    { date: new Date(2024, 8, 28), title: 'Cierre mensual' }
  ];

  agenda = [
    { time: '08:00 am', title: 'Reunión de equipo', subtitle: 'Revisión general', bgColor: 'rgba(206, 212, 255, 0.3)' },
    { time: '10:00 am', title: 'Análisis de datos', subtitle: 'Estadísticas mensuales', bgColor: 'rgba(255, 236, 179, 0.5)' },
    { time: '10:30 am', title: 'Presentación', subtitle: 'Nuevos indicadores', bgColor: 'rgba(213, 242, 244, 0.3)' }
  ];

  messages = [
    {
      avatar: 'assets/avatar1.jpg',
      name: 'Dr. Juan Pérez',
      message: 'Por favor asegúrate que los reportes mensuales estén listos antes del viernes',
      time: '9:00 AM'
    },
    {
      avatar: 'assets/avatar2.jpg',
      name: 'Lic. María González',
      message: 'La capacitación sobre el nuevo sistema está programada para el lunes',
      time: '10:15 AM'
    }
  ];

  ngAfterViewInit(): void {
    this.initBarChart();
    this.initPieChart();
    this.generateCalendar();
  }

  initBarChart() {
    const ctx = document.getElementById('barChart') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
        datasets: [
          {
            label: 'Presentes',
            data: [65, 75, 90, 70, 75],
            backgroundColor: '#FFD970',
            borderRadius: 4,
            maxBarThickness: 22
          },
          {
            label: 'Ausentes',
            data: [55, 60, 70, 80, 65],
            backgroundColor: '#A8DAEE',
            borderRadius: 4,
            maxBarThickness: 22
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        // cutout: '70%',
        plugins: {
          legend: {
            position: 'top',
            align: 'start',
            labels: {
              boxWidth: 10,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          title: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              stepSize: 25
            },
            grid: {
              display: true,
              drawTicks: true
            },
            border: {
              display: false
            }
          },
          x: {
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  generateCalendar(month = this.currentDate.getMonth(), year = this.currentDate.getFullYear()) {
    // Actualizar el mes que se muestra
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    this.displayMonth = `${monthNames[month]} ${year}`;

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const numDaysInMonth = lastDayOfMonth.getDate();

    // Determinar el primer día para mostrar (puede ser del mes anterior)
    let firstDayOfCalendar = new Date(firstDayOfMonth);
    firstDayOfCalendar.setDate(1 - firstDayOfMonth.getDay());

    this.calendarDays = [];

    // Generar 42 días (6 semanas)
    for (let i = 0; i < 42; i++) {
      const currentDate = new Date(firstDayOfCalendar);
      currentDate.setDate(firstDayOfCalendar.getDate() + i);

      const day = currentDate.getDate();
      const currentMonth = currentDate.getMonth() === month;

      // Verificar si es hoy
      const today = new Date();
      const isToday = currentDate.getDate() === today.getDate() &&
        currentDate.getMonth() === today.getMonth() &&
        currentDate.getFullYear() === today.getFullYear();

      // Verificar si hay eventos para este día
      const hasEvent = this.events.some(event =>
        event.date.getDate() === currentDate.getDate() &&
        event.date.getMonth() === currentDate.getMonth() &&
        event.date.getFullYear() === currentDate.getFullYear()
      );

      this.calendarDays.push({
        day,
        date: new Date(currentDate),
        currentMonth,
        isToday,
        hasEvent
      });
    }
  }

  prevMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() - 1);
    this.generateCalendar(this.currentDate.getMonth(), this.currentDate.getFullYear());
  }

  nextMonth() {
    this.currentDate.setMonth(this.currentDate.getMonth() + 1);
    this.generateCalendar(this.currentDate.getMonth(), this.currentDate.getFullYear());
  }

  selectDate(date: Date) {
    this.selectedDate = date;

    // Actualizar el contenido de la agenda según la fecha seleccionada
    const dayEvents = this.events.filter(event =>
      event.date.getDate() === date.getDate() &&
      event.date.getMonth() === date.getMonth() &&
      event.date.getFullYear() === date.getFullYear()
    );

    if (dayEvents.length > 0) {
      // Aquí podrías actualizar la agenda con los eventos del día seleccionado
      console.log('Eventos para el día seleccionado:', dayEvents);
    }
  }

  initPieChart() {
    const ctx = document.getElementById('pieChart') as HTMLCanvasElement;
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Neonatología', 'Emergencias', 'Administración', 'Otros'],
        datasets: [{
          data: [45, 40, 15],
          backgroundColor: ['#A8DAEE', '#FFD970', '#D8D8FF'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 10,
              usePointStyle: true,
              pointStyle: 'circle',
              padding: 20
            }
          }
        }
      }
    });
  }
}
