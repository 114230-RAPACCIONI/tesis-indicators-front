import { Component, Input, AfterViewInit, ViewChild, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-horizontal-bar-chart',
  standalone: true,
  templateUrl: './horizontal-bar-chart.component.html',
  styleUrls: ['./horizontal-bar-chart.component.css']
})
export class HorizontalBarChartComponent implements AfterViewInit, OnChanges {
  @Input() chartData: any;
  @Input() chartOptions: any;
  @ViewChild('horizontalBarChartCanvas', { static: true }) horizontalBarChartCanvas!: ElementRef<HTMLCanvasElement>;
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
    this.chart = new Chart(this.horizontalBarChartCanvas.nativeElement, {
      type: 'bar',
      data: this.chartData,
      options: {
        ...this.chartOptions,
        indexAxis: 'y'
      }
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
