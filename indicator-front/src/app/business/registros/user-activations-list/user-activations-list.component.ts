import {Component, inject, OnInit} from '@angular/core';
import {FormControl, FormsModule} from '@angular/forms';
import {Location} from '@angular/common';
import {AreaDto} from '../../../core/models/area.model';

@Component({
  selector: 'app-user-activations-list',
  imports: [
    FormsModule
  ],
  templateUrl: './user-activations-list.component.html',
  styleUrl: './user-activations-list.component.css'
})
export class UserActivationsListComponent implements OnInit {


  private location = inject(Location);

  areas: AreaDto[] = [];
  successMessage = '';
  message: string = '';
  areaIdToDelete?: number;
  confirmModal: any;
  errorMessage = '';
  filteredAreas: AreaDto[] = [];
  searchTerm = new FormControl('');
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  ngOnInit() {

  }

}
