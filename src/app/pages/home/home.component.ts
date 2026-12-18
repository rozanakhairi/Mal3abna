
import { Component, OnInit } from '@angular/core';
import { Field, FieldService } from '../../services/field.service';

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

  // Get available fields from the backend
  loadFeaturedFields() {

    this.isLoading = true;
    this.errorMessage = '';

    this.fieldService.getAllFields().subscribe({

      next: (fields) => {

        // Show only available fields
        this.featuredFields = fields
          .filter(field => field.available === true)
          .slice(0, 3);

        this.isLoading = false;

      },

      error: (error) => {

        this.errorMessage = 'Unable to load fields. Please try again later.';

        this.isLoading = false;

        console.log('Fields Error:', error);

      }

    });

  }

}
