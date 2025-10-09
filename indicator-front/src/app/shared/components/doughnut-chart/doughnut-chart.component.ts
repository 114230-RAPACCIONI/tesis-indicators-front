import { Component, Input, AfterViewInit, ViewChild, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-doughnut-chart',
  standalone: true,
  templateUrl: './doughnut-chart.component.html',
  styleUrls: ['./doughnut-chart.component.css']
})
export class DoughnutChartComponent implements AfterViewInit, OnChanges {
  @Input() chartData: any;
  @Input() chartOptions: any;
  @ViewChild('doughnutChartCanvas', { static: true }) doughnutChartCanvas!: ElementRef<HTMLCanvasElement>;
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
    this.chart = new Chart(this.doughnutChartCanvas.nativeElement, {
      type: 'doughnut',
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
