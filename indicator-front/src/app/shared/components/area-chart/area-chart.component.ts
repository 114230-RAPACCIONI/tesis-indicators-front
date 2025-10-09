import { Component, Input, AfterViewInit, ViewChild, ElementRef, OnChanges, SimpleChanges } from '@angular/core';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-area-chart',
  standalone: true,
  templateUrl: './area-chart.component.html',
  styleUrls: ['./area-chart.component.css']
})
export class AreaChartComponent implements AfterViewInit, OnChanges {
  @Input() chartData: any;
  @Input() chartOptions: any;
  @ViewChild('areaChartCanvas', { static: true }) areaChartCanvas!: ElementRef<HTMLCanvasElement>;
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
    this.chart = new Chart(this.areaChartCanvas.nativeElement, {
      type: 'line',
      data: this.chartData,
      options: {
        ...this.chartOptions,
        elements: {
          line: {
            fill: true
          }
        }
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
