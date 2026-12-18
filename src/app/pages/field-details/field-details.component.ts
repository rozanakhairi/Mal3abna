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

  private static readonly pitchClock = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  get today(): string { return FieldDetailsComponent.cairoDateTime().date; }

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
    this.field = null;

    this.fieldService.getFieldById(id).subscribe({

      next: (response) => {

        this.isLoading = false;

        if (!response || response.id !== id) {
          this.errorMessage = 'The server did not return this field. Try again.';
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
    if (this.isBooking) { return; }

    this.bookingMessage = '';
    this.bookingError = '';

    if (!this.field || !this.field.available) {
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

    const now = FieldDetailsComponent.cairoDateTime();
    if (this.bookingDate < now.date || (this.bookingDate === now.date && this.startTime <= now.time)) {
      this.bookingError = 'Choose a time that has not passed (Egypt time).';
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
        if (error.status === 409 && error.error?.message === 'Field is not available' && this.field) {
          this.field = { ...this.field, available: false };
        } else if (error.status === 404) {
          this.field = null;
          this.notFound = true;
        }
        this.bookingError = this.describeError(error);
      }

    });
  }

  private describeError(error: HttpErrorResponse): string {

    if (error.status === 0) {
      return 'Could not reach the server. Check your connection and try again.';
    }

    if (error.status === 409) {
      return error.error?.message === 'This field is already booked at this time'
        ? 'This field is already booked at that time. Please pick another slot.'
        : 'That slot could not be booked. Refresh the field before trying again.';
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

  private static cairoDateTime(): { date: string; time: string } {
    const parts = this.pitchClock.formatToParts(new Date());
    const value = (key: string) => parts.find(part => part.type === key)?.value;
    return { date: `${value('year')}-${value('month')}-${value('day')}`, time: `${value('hour')}:${value('minute')}` };
  }
}
