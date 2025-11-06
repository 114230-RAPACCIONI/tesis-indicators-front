import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loading-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loading-skeleton.component.html',
  styleUrls: ['./loading-skeleton.component.css']
})
export class LoadingSkeletonComponent {
  @Input() type: 'text' | 'avatar' | 'card' | 'table' | 'circle' | 'custom' = 'text';
  @Input() width: string = '100%';
  @Input() height: string = '1rem';
  @Input() lines: number = 3;
  @Input() rows: number = 5;
  @Input() columns: number = 4;

  get linesArray(): any[] {
    return Array(this.lines).fill(0);
  }

  get rowsArray(): any[] {
    return Array(this.rows).fill(0);
  }

  get columnsArray(): any[] {
    return Array(this.columns).fill(0);
  }
}

