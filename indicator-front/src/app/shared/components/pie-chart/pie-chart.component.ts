import { Component, Input, AfterViewInit, ViewChild, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-pie-chart',
  standalone: true,
  template: `<canvas #pieChartCanvas></canvas>`,
  styleUrls: ['./pie-chart.component.css']
})
export class PieChartComponent implements AfterViewInit, OnChanges {
  @Input() chartData: any;
  @Input() chartOptions: any;
  @ViewChild('pieChartCanvas', { static: true }) pieChartCanvas!: ElementRef<HTMLCanvasElement>;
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
    this.chart = new Chart(this.pieChartCanvas.nativeElement, {
      type: 'pie',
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