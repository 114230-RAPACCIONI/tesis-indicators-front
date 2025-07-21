import { Component, Input, AfterViewInit, ViewChild, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: `<canvas #barChartCanvas></canvas>`,
  styleUrls: ['./bar-chart.component.css']
})
export class BarChartComponent implements AfterViewInit, OnChanges {
  @Input() chartData: any;
  @Input() chartOptions: any;
  @ViewChild('barChartCanvas', { static: true }) barChartCanvas!: ElementRef<HTMLCanvasElement>;
  private chart: Chart | undefined;

  ngAfterViewInit() {
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['chartData'] && !changes['chartData'].firstChange) {
      this.updateChart();
    }
  }

  private renderChart() {
    if (this.chart) {
      this.chart.destroy();
    }
    this.chart = new Chart(this.barChartCanvas.nativeElement, {
      type: 'bar',
      data: this.chartData,
      options: this.chartOptions
    } as ChartConfiguration);
  }

  private updateChart() {
    if (this.chart) {
      this.chart.data = this.chartData;
      this.chart.options = this.chartOptions;
      this.chart.update();
    } else {
      this.renderChart();
    }
  }
} 