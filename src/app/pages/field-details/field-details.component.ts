import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { Field } from '../../models/field.model';
import { FieldService } from '../../services/field.service';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-field-details',
  templateUrl: './field-details.component.html',
  styleUrls: ['./field-details.component.css']
})
export class FieldDetailsComponent implements OnInit {

  field: Field | null = null;

  isLoading = false;
  errorMessage = '';
  notFound = false;

  // Booking form
  bookingDate = '';
  startTime = '';
  endTime = '';
  bookingMessage = '';
  bookingError = '';
  isBooking = false;

  // Dates must be picked from today onwards, in the visitor's own timezone
  readonly today = FieldDetailsComponent.localToday();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fieldService: FieldService,
    private bookingService: BookingService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || isNaN(id)) {
      this.notFound = true;
      return;
    }

    this.loadField(id);
  }

  loadField(id: number): void {

    this.isLoading = true;
    this.errorMessage = '';
    this.notFound = false;

    this.fieldService.getFieldById(id).subscribe({

      next: (response) => {

        this.isLoading = false;

        // The backend answers 200 with an empty body when the field does not exist
        if (!response || (response as Field).id === undefined) {
          this.field = null;
          this.notFound = true;
          return;
        }

        this.field = response;
      },

      error: (error: HttpErrorResponse) => {
        this.isLoading = false;

        if (error.status === 404) {
          this.notFound = true;
          return;
        }

        this.errorMessage = 'Unable to load field details right now.';
      }

    });
  }

  /** Price for the chosen slot, or null while the times are not usable yet. */
  get totalPrice(): number | null {

    if (!this.field || !this.startTime || !this.endTime) {
      return null;
    }

    const start = this.toMinutes(this.startTime);
    const end = this.toMinutes(this.endTime);

    if (start === null || end === null || end <= start) {
      return null;
    }

    return Math.round(((end - start) / 60) * this.field.pricePerHour);
  }

  book(): void {

    this.bookingMessage = '';
    this.bookingError = '';

    if (!this.field) {
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/field-details/${this.field.id}` }
      });
      return;
    }

    if (!this.bookingDate || !this.startTime || !this.endTime) {
      this.bookingError = 'Please choose a date, a start time and an end time.';
      return;
    }

    const start = this.toMinutes(this.startTime);
    const end = this.toMinutes(this.endTime);

    if (start === null || end === null || end <= start) {
      this.bookingError = 'The end time must be after the start time.';
      return;
    }

    this.isBooking = true;
    const requestToken = this.authService.getToken();

    // The backend takes the player from the token, so no playerId is sent
    this.bookingService.createBooking({
      fieldId: this.field.id,
      bookingDate: this.bookingDate,
      startTime: this.startTime,
      endTime: this.endTime
    }).subscribe({

      next: (booking) => {
        this.isBooking = false;
        if (!booking || !Number.isSafeInteger(booking.id) || booking.id <= 0) {
          this.bookingError = 'The server did not confirm this request. Check My Bookings before trying again.';
          return;
        }
        this.authService.rememberBookingPlayerId(booking.playerId, requestToken);
        this.bookingMessage = 'Booking request sent. Follow its status in My Bookings.';
        this.startTime = '';
        this.endTime = '';
      },

      error: (error: HttpErrorResponse) => {
        this.isBooking = false;
        this.bookingError = this.describeError(error);
      }

    });
  }

  private describeError(error: HttpErrorResponse): string {

    if (error.status === 0) {
      return 'Could not reach the server. Check your connection and try again.';
    }

    if (error.status === 409) {
      return 'This field is already booked at that time. Please pick another slot.';
    }

    if (error.status === 403) {
      return 'Only player accounts can book a field. Sign in with a player account to book.';
    }

    if (error.status === 401) {
      return 'Your session ended. Please sign in again.';
    }

    if (error.status === 400) {
      return 'Please check the date and the times you entered.';
    }

    // No ControllerAdvice yet, so an error body may be empty
    const body = error.error;

    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message) {
      return body.message;
    }

    return 'The booking could not be sent. Please try again.';
  }

  private toMinutes(value: string): number | null {

    const parts = value.split(':');

    if (parts.length < 2) {
      return null;
    }

    const hours = Number(parts[0]);
    const minutes = Number(parts[1]);

    if (isNaN(hours) || isNaN(minutes)) {
      return null;
    }

    return hours * 60 + minutes;
  }

  private static localToday(): string {

    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${now.getFullYear()}-${month}-${day}`;
  }
}
