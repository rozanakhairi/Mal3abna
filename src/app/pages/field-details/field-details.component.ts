
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Field, FieldService } from '../../services/field.service';

@Component({
  selector: 'app-field-details',
  templateUrl: './field-details.component.html',
  styleUrls: ['./field-details.component.css']
})
export class FieldDetailsComponent implements OnInit {

  field: Field | null = null;

  isLoading = false;
  errorMessage = '';

  constructor(
    private route: ActivatedRoute,
    private fieldService: FieldService
  ) { }

  ngOnInit(): void {
    // Get the field ID from the URL
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Check if the ID is valid
    if (!id || isNaN(id)) {
      this.errorMessage = 'Invalid field ID.';
      return;
    }

    this.loadField(id);
  }

  // Get field details from the backend
  loadField(id: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.fieldService.getFieldById(id).subscribe({
      next: (response) => {
        this.field = response;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Unable to load field details.';
        this.isLoading = false;
        console.log('Field Details Error:', error);
      }
    });
  }
}
