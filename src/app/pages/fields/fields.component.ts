
import { Component, OnInit } from '@angular/core';
import { Field, FieldService } from '../../services/field.service';

@Component({
  selector: 'app-fields',
  templateUrl: './fields.component.html',
  styleUrls: ['./fields.component.css']
})
export class FieldsComponent implements OnInit {

  searchText: string = '';
  selectedSport: string = '';

  // Store fields returned from the backend
  fields: Field[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(private fieldService: FieldService) { }

  ngOnInit(): void {
    this.loadFields();
  }

  // Get all fields from the backend
  loadFields() {
    this.isLoading = true;
    this.errorMessage = '';

    this.fieldService.getAllFields().subscribe({
      next: (response) => {
        this.fields = response;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Unable to load fields. Please try again later.';
        this.isLoading = false;
        console.log('Fields Error:', error);
      }
    });
  }

  // Filter fields by name and sport type
  get filteredFields(): Field[] {
    return this.fields.filter(field => {

      const matchesName = field.name
        .toLowerCase()
        .includes(this.searchText.toLowerCase());

      const matchesSport = this.selectedSport === '' ||
        field.sportType.toLowerCase() === this.selectedSport.toLowerCase();

      return matchesName && matchesSport;
    });
  }

}
