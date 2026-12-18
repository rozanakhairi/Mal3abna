import { Component, OnInit } from '@angular/core';

import { Field } from '../../models/field.model';
import { FieldService } from '../../services/field.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {

  featuredFields: Field[] = [];

  isLoading = false;
  errorMessage = '';

  constructor(private fieldService: FieldService) { }

  ngOnInit(): void {
    this.loadFeaturedFields();
  }

  // Only fields that can actually be booked
  loadFeaturedFields(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.fieldService.getAvailableFields().subscribe({

      next: (fields) => {
        this.isLoading = false;
        if (!Array.isArray(fields)) {
          this.errorMessage = 'The server did not return a field list. Try again.';
          return;
        }
        this.featuredFields = fields.slice(0, 3);
      },

      error: () => {
        this.errorMessage = 'Unable to load fields right now. Please try again later.';
        this.isLoading = false;
      }

    });
  }

  sportLabel(field: Field): string {
    return field.sportType ? field.sportType : 'Sports field';
  }

}
