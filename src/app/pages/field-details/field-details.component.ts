import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { Field } from '../../models/field.model';
import { FieldService } from '../../services/field.service';
import { BookingService } from '../../services/booking.service';
import { AuthService } from '../../services/auth.service';
import { ConfirmationDialogService } from '../../components/confirmation-dialog.component';

/** One day in the booking date strip. */
interface BookingDay {
  value: string;
  weekday: string;
  dateLabel: string;
}

/** A chosen range of free slots, priced and ready to send. */
interface SlotSelection {
  start: string;
  end: string;
  hours: number;
}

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

  // Booking: every half-hour slot of a day, from 08:00 to 23:00
  readonly slotMinutes = 30;
  readonly firstSlot = '08:00';
  readonly lastSlotStart = '22:30';
  readonly visibleDays = 14;

  readonly slots: string[] = this.buildSlots();

  days: BookingDay[] = [];
  bookingDate = '';
  bookedIntervals: { start: number; end: number }[] = [];
  isLoadingSlots = false;
  slotsError = '';
  selectedSlots: string[] = [];

  bookingMessage = '';
  bookingError = '';
  isBooking = false;

  private static readonly pitchClock = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fieldService: FieldService,
    private bookingService: BookingService,
    private authService: AuthService,
    private confirmation: ConfirmationDialogService
  ) { }

  ngOnInit(): void {

    this.days = this.buildDays();
    this.bookingDate = this.days[0].value;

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
        this.loadBookedSlots();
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

  // ------------------------------------------------------------------ the day

  private buildDays(): BookingDay[] {

    const today = FieldDetailsComponent.cairoDateTime().date;
    const [year, month, day] = today.split('-').map(Number);
    const days: BookingDay[] = [];

    for (let index = 0; index < this.visibleDays; index++) {

      const date = new Date(Date.UTC(year, month - 1, day + index));
      const value = date.toISOString().slice(0, 10);

      days.push({
        value,
        weekday: index === 0 ? 'Today' : index === 1 ? 'Tomorrow'
          : date.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }),
        dateLabel: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
      });
    }

    return days;
  }

  selectDay(value: string): void {

    if (value === this.bookingDate) {
      return;
    }

    this.bookingDate = value;
    this.selectedSlots = [];
    this.bookingError = '';
    this.loadBookedSlots();
  }

  // ----------------------------------------------------------------- the slots

  private buildSlots(): string[] {

    const slots: string[] = [];
    const first = this.toMinutes(this.firstSlot) ?? 0;
    const last = this.toMinutes(this.lastSlotStart) ?? 0;

    for (let minutes = first; minutes <= last; minutes += this.slotMinutes) {
      slots.push(this.toTime(minutes));
    }

    return slots;
  }

  loadBookedSlots(): void {

    if (!this.field) {
      return;
    }

    const fieldId = this.field.id;
    const date = this.bookingDate;

    this.isLoadingSlots = true;
    this.slotsError = '';

    this.bookingService.getBookedSlots(fieldId, date).subscribe({

      next: (response) => {

        // Ignore a late answer for a day the visitor has already moved away from.
        if (!this.field || this.field.id !== fieldId || this.bookingDate !== date) {
          return;
        }

        this.isLoadingSlots = false;
        this.bookedIntervals = (Array.isArray(response) ? response : [])
          .map(slot => ({
            start: this.toMinutes(String(slot?.startTime ?? '')),
            end: this.toMinutes(String(slot?.endTime ?? ''))
          }))
          .filter(slot => slot.start !== null && slot.end !== null && slot.end > slot.start)
          .map(slot => ({ start: slot.start as number, end: slot.end as number }));
      },

      error: () => {
        if (!this.field || this.field.id !== fieldId || this.bookingDate !== date) {
          return;
        }
        this.isLoadingSlots = false;
        this.bookedIntervals = [];
        this.slotsError = 'Could not load the times already booked. Refresh the page before booking.';
      }

    });
  }

  slotState(time: string): 'available' | 'booked' | 'past' {

    const start = this.toMinutes(time) ?? 0;
    const end = start + this.slotMinutes;

    if (this.bookedIntervals.some(interval => start < interval.end && interval.start < end)) {
      return 'booked';
    }

    const now = FieldDetailsComponent.cairoDateTime();

    if (this.bookingDate === now.date && start <= (this.toMinutes(now.time) ?? 0)) {
      return 'past';
    }

    return 'available';
  }

  isSelected(time: string): boolean {
    return this.selectedSlots.indexOf(time) !== -1;
  }

  toggleSlot(time: string): void {

    if (this.slotState(time) !== 'available') {
      return;
    }

    this.bookingMessage = '';
    this.bookingError = '';

    if (this.isSelected(time)) {
      const remaining = this.selectedSlots.filter(value => value !== time);
      // Dropping a slot in the middle would leave a gap, so keep only the clicked one.
      this.selectedSlots = this.isContiguous(remaining) ? remaining : [time];
      return;
    }

    const next = [...this.selectedSlots, time];
    // Only neighbouring slots may be added; a jump starts a new selection.
    this.selectedSlots = this.isContiguous(next) ? next : [time];
  }

  private isContiguous(times: string[]): boolean {

    if (times.length <= 1) {
      return true;
    }

    const indexes = times.map(time => this.slots.indexOf(time)).sort((a, b) => a - b);

    return indexes.every((value, index) => index === 0 || value === indexes[index - 1] + 1);
  }

  get selectedRange(): SlotSelection | null {

    if (this.selectedSlots.length === 0) {
      return null;
    }

    const indexes = this.selectedSlots.map(time => this.slots.indexOf(time)).sort((a, b) => a - b);
    const start = this.slots[indexes[0]];
    const lastStart = this.slots[indexes[indexes.length - 1]];

    return {
      start,
      end: this.toTime((this.toMinutes(lastStart) ?? 0) + this.slotMinutes),
      hours: (indexes.length * this.slotMinutes) / 60
    };
  }

  get totalPrice(): number | null {

    const range = this.selectedRange;

    if (!this.field || !range) {
      return null;
    }

    return Math.round(range.hours * this.field.pricePerHour);
  }

  durationLabel(hours: number): string {

    if (hours === 0.5) {
      return '30 minutes';
    }

    return hours === 1 ? '1 hour' : `${hours} hours`;
  }

  formatTime(time: string): string {

    const minutes = this.toMinutes(time);

    if (minutes === null) {
      return time;
    }

    const hour = Math.floor(minutes / 60) % 24;
    const suffix = hour >= 12 ? 'PM' : 'AM';

    return `${hour % 12 === 0 ? 12 : hour % 12}:${String(minutes % 60).padStart(2, '0')} ${suffix}`;
  }

  // ---------------------------------------------------------------- booking it

  async book(): Promise<void> {

    if (this.isBooking || !this.field) {
      return;
    }

    this.bookingMessage = '';
    this.bookingError = '';

    if (!this.field.available) {
      return;
    }

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/field-details/${this.field.id}` }
      });
      return;
    }

    const range = this.selectedRange;

    if (!range) {
      this.bookingError = 'Pick at least one free slot first.';
      return;
    }

    if (this.slotState(range.start) !== 'available') {
      this.bookingError = 'That time is no longer free. Pick another slot.';
      return;
    }

    const confirmed = await this.confirmation.confirm({
      title: 'Send this booking request?',
      question: `${this.field.name} sends it to the owner, who confirms it.`,
      entity: `${this.formatTime(range.start)} to ${this.formatTime(range.end)}`,
      detail: `${this.bookingDate} · ${this.durationLabel(range.hours)} · ${this.totalPrice} EGP`,
      confirmLabel: 'Send request'
    });

    if (!confirmed || !this.field) {
      return;
    }

    this.isBooking = true;
    const requestToken = this.authService.getToken();
    const fieldId = this.field.id;

    // The backend takes the player from the token, so no playerId is sent
    this.bookingService.createBooking({
      fieldId,
      bookingDate: this.bookingDate,
      startTime: range.start,
      endTime: range.end
    }).subscribe({

      next: (booking) => {
        this.isBooking = false;
        if (!booking || !Number.isSafeInteger(booking.id) || booking.id <= 0) {
          this.bookingError = 'The server did not confirm this request. Check My Bookings before trying again.';
          return;
        }
        this.authService.rememberBookingPlayerId(booking.playerId, requestToken);
        this.bookingMessage = 'Booking request sent. Follow its status in My Bookings.';
        this.selectedSlots = [];
        this.loadBookedSlots();
      },

      error: (error: HttpErrorResponse) => {
        this.isBooking = false;
        if (error.status === 409 && error.error?.message === 'Field is not available' && this.field) {
          this.field = { ...this.field, available: false };
        } else if (error.status === 409) {
          // Someone took the slot between loading the day and sending the request.
          this.loadBookedSlots();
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
        ? 'Someone took that slot a moment ago. Pick another one.'
        : 'That slot could not be booked. Refresh the field before trying again.';
    }

    if (error.status === 403) {
      return 'Only player accounts can book a field. Sign in with a player account to book.';
    }

    if (error.status === 401) {
      return 'Your session ended. Please sign in again.';
    }

    if (error.status === 400) {
      return 'Please check the date and the times you picked.';
    }

    return 'The booking could not be sent. Please try again.';
  }

  // ------------------------------------------------------------------ helpers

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

  private toTime(minutes: number): string {
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
  }

  private static cairoDateTime(): { date: string; time: string } {
    const parts = this.pitchClock.formatToParts(new Date());
    const value = (key: string) => parts.find(part => part.type === key)?.value;
    return { date: `${value('year')}-${value('month')}-${value('day')}`, time: `${value('hour')}:${value('minute')}` };
  }
}
