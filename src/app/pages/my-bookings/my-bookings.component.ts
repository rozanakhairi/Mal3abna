import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import { Booking } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css']
})
export class MyBookingsComponent implements OnInit {

  bookings: Booking[] = [];

  isLoading = false;
  errorMessage = '';
  missingUserId = false;

  constructor(
    private bookingService: BookingService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {

    this.missingUserId = false;
    this.isLoading = true;
    this.errorMessage = '';

    this.authService.resolveUserId().subscribe(playerId => {
      if (playerId === null) {
        this.missingUserId = true;
        this.isLoading = false;
        this.bookings = [];
        return;
      }
      this.fetchBookings(playerId);
    });
  }

  private fetchBookings(playerId: number): void {
    this.bookingService.getBookingsByPlayer(playerId).subscribe({

      next: (response) => {
        this.bookings = (response || []).map(booking => this.withNormalizedStatus(booking));
        this.isLoading = false;
      },

      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = this.describeError(error);
      }

    });
  }

  get totalBookings(): number {
    return this.bookings.length;
  }

  get pendingBookings(): number {
    return this.bookings.filter(booking => booking.status === 'PENDING').length;
  }

  get approvedBookings(): number {
    return this.bookings.filter(booking => booking.status === 'APPROVED').length;
  }

  statusClass(status: string): string {
    return (status || 'PENDING').toLowerCase();
  }

  formatDate(value: string): string {
    if (!value) {
      return 'Date to be confirmed';
    }

    const parts = value.split('-');

    if (parts.length !== 3) {
      return value;
    }

    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    if (isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  formatTime(value: string): string {
    return value ? value.slice(0, 5) : '';
  }

  private withNormalizedStatus(booking: Booking): Booking {
    return {
      ...booking,
      status: (booking.status || 'PENDING').toUpperCase()
    };
  }

  private describeError(error: HttpErrorResponse): string {

    if (error.status === 0) {
      return 'Could not reach the server. Check your connection and try again.';
    }

    if (error.status === 403) {
      return 'You can only see your own bookings.';
    }

    if (error.status === 401) {
      return 'Your session ended. Please sign in again.';
    }

    return 'Unable to load your bookings right now.';
  }

}
