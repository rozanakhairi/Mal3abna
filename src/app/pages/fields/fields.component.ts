import { Component, OnInit } from '@angular/core';

import { Field } from '../../models/field.model';
import { FieldService } from '../../services/field.service';

@Component({
  selector: 'app-fields',
  templateUrl: './fields.component.html',
  styleUrls: ['./fields.component.css']
})
export class FieldsComponent implements OnInit {

  searchText = '';
  selectedSport = '';

  fields: Field[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(private fieldService: FieldService) { }

  ngOnInit(): void {
    this.loadFields();
  }

  loadFields(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.fieldService.getAllFields().subscribe({

      next: (response) => {
        this.isLoading = false;
        if (!Array.isArray(response)) {
          this.errorMessage = 'The server did not return a field list. Try again.';
          return;
        }
        this.fields = response;
      },

      error: () => {
        this.errorMessage = 'Unable to load fields. Please try again later.';
        this.isLoading = false;
      }

    });
  }

  // Sports that actually appear in the data, instead of a hardcoded list
  get sports(): string[] {

    const found: string[] = [];

    this.fields.forEach(field => {
      const sport = field.sportType;

      if (sport && found.indexOf(sport) === -1) {
        found.push(sport);
      }
    });

    return found.sort();
  }

  // Search across name, location and sport type
  get filteredFields(): Field[] {

    const term = this.searchText.trim().toLowerCase();

    return this.fields.filter(field => {

      const name = (field.name || '').toLowerCase();
      const location = (field.location || '').toLowerCase();
      const sport = (field.sportType || '').toLowerCase();

      const matchesTerm = !term ||
        name.indexOf(term) !== -1 ||
        location.indexOf(term) !== -1 ||
        sport.indexOf(term) !== -1;

      const matchesSport = !this.selectedSport ||
        sport === this.selectedSport.toLowerCase();

      return matchesTerm && matchesSport;
    });
  }

  get availableCount(): number {
    return this.fields.filter(field => field.available === true).length;
  }

  sportLabel(field: Field): string {
    return field.sportType ? field.sportType.toUpperCase() : 'SPORT';
  }
}
