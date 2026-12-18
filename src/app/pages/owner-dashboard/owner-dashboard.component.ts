import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { map } from 'rxjs/operators';

import { Booking } from '../../models/booking.model';
import { Field, FieldRequest } from '../../models/field.model';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';
import { ConfirmationDialogService } from '../../components/confirmation-dialog.component';
import { FieldService } from '../../services/field.service';

@Component({
  selector: 'app-owner-dashboard',
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.css']
})
export class OwnerDashboardComponent implements OnInit {

  fields: Field[] = [];
  bookings: Booking[] = [];

  isLoadingFields = false;
  isLoadingBookings = false;
  fieldsError = '';
  bookingsError = '';
  actionError = '';

  missingUserId = false;
  isResolvingProfile = false;

  @ViewChild('fieldEditorHeading') private fieldEditorHeading?: ElementRef<HTMLElement>;

  private revealFieldEditor(): void {
    this.showForm = true;
    requestAnimationFrame(() => {
      const element = this.fieldEditorHeading?.nativeElement;
      if (element) {
        element.scrollIntoView({ block: 'center' });
        element.focus({ preventScroll: true });
      }
    });
  }

  // Create / edit form
  showForm = false;
  editingId: number | null = null;
  isSaving = false;
  private deletingFieldId: number | null = null;
  formError = '';
  formMessage = '';

  form = {
    name: '',
    location: '',
    sportType: '',
    pricePerHour: null as number | null,
    imageUrl: '',
    description: ''
  };

  // Booking request being approved or rejected
  updatingBookingId: number | null = null;

  constructor(
    private authService: AuthService,
    private fieldService: FieldService,
    private bookingService: BookingService,
    private router: Router,
    private confirmation: ConfirmationDialogService
  ) { }

  ngOnInit(): void {
    this.reload();
  }

  // ------------------------------------------------------------------ loading

  loadFields(ownerId: number): void {

    this.isLoadingFields = true;
    this.fieldsError = '';

    this.fieldService.getFieldsByOwner(ownerId).subscribe({

      next: (response) => {
        this.isLoadingFields = false;
        if (!Array.isArray(response)) {
          this.fieldsError = 'The server did not return a field list. Try again.';
          return;
        }
        this.fields = response;
      },

      error: (error: HttpErrorResponse) => {
        this.isLoadingFields = false;
        this.fieldsError = this.describeError(error, 'Unable to load your fields right now.');
      }

    });
  }

  loadBookings(ownerId: number): void {

    this.isLoadingBookings = true;
    this.bookingsError = '';

    this.bookingService.getBookingsByOwner(ownerId).subscribe({

      next: (response) => {
        if (!Array.isArray(response)) {
          this.isLoadingBookings = false;
          this.bookingsError = 'The server did not return a booking list. Try again.';
          return;
        }
        this.bookings = response.map(booking => ({
          ...booking,
          status: (booking.status || 'PENDING').toUpperCase()
        }));
        this.isLoadingBookings = false;
      },

      error: (error: HttpErrorResponse) => {
        this.isLoadingBookings = false;
        this.bookingsError = this.describeError(error, 'Unable to load booking requests right now.');
      }

    });
  }

  reload(verifySession = false): void {
    this.isResolvingProfile = true;
    const ownerId$ = verifySession || this.authService.getUserId() === null
      ? this.authService.refreshProfile(true).pipe(map(user => {
          if (user && user.role !== 'OWNER') {
            this.router.navigateByUrl(this.authService.homeForRole(user.role));
            return null;
          }
          return user?.id ?? null;
        }))
      : this.authService.resolveUserId();

    ownerId$.subscribe({
      next: ownerId => {
        this.isResolvingProfile = false;
        this.missingUserId = ownerId === null;
        if (ownerId !== null) {
          this.loadFields(ownerId);
          this.loadBookings(ownerId);
        }
      },
      error: (error: HttpErrorResponse) => {
        this.isResolvingProfile = false;
        this.missingUserId = true;
        if (error.status === 403 && error.error?.message === 'Your account is not active') {
          // The JWT filter does not report which inactive state applies.
          // The unauthenticated login call can show the exact status.
          this.authService.logout();
          this.router.navigate(['/login'], { queryParams: { inactive: '1' } });
        }
      }
    });
  }

  // --------------------------------------------------------------- statistics

  get totalBookings(): number {
    return this.bookings.length;
  }

  get pendingRequests(): number {
    return this.bookings.filter(booking => booking.status === 'PENDING').length;
  }

  // -------------------------------------------------------------- field form

  openCreateForm(): void {
    if (this.showForm && this.editingId === null) {
      this.revealFieldEditor();
      return;
    }
    this.editingId = null;
    this.formError = '';
    this.formMessage = '';
    this.form = {
      name: '',
      location: '',
      sportType: '',
      pricePerHour: null,
      imageUrl: '',
      description: ''
    };
    this.revealFieldEditor();
  }

  openEditForm(field: Field): void {
    if (this.isSaving || field.ownerId !== this.authService.getUserId()) { return; }
    this.editingId = field.id;
    this.formError = '';
    this.formMessage = '';
    this.form = {
      name: field.name || '',
      location: field.location || '',
      sportType: field.sportType || '',
      pricePerHour: field.pricePerHour,
      imageUrl: field.imageUrl || '',
      description: field.description || ''
    };
    this.revealFieldEditor();
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingId = null;
    this.formError = '';
  }

  saveField(): void {
    if (this.isSaving || !this.showForm) { return; }

    this.formError = '';
    this.formMessage = '';

    if (!this.form.name.trim() || !this.form.location.trim()) {
      this.formError = 'A name and a location are required.';
      return;
    }

    if (this.form.pricePerHour === null || !Number.isFinite(Number(this.form.pricePerHour)) || Number(this.form.pricePerHour) <= 0) {
      this.formError = 'Please enter a price per hour greater than zero.';
      return;
    }

    const payload: FieldRequest = {
      name: this.form.name.trim(),
      location: this.form.location.trim(),
      sportType: (this.form.sportType || '').trim(),
      pricePerHour: Number(this.form.pricePerHour),
      imageUrl: (this.form.imageUrl || '').trim(),
      description: (this.form.description || '').trim()
    };

    this.isSaving = true;

    const request = this.editingId === null
      ? this.fieldService.createField(payload)
      : this.fieldService.updateField(this.editingId, payload);

    request.subscribe({

      next: field => {
        this.isSaving = false;
        if (!field || !Number.isSafeInteger(field.id) || field.id <= 0) {
          this.formError = 'The server did not confirm the save. Check your fields before trying again.';
          return;
        }
        this.showForm = false;
        this.editingId = null;
        this.formMessage = 'Field saved.';
        this.reload();
      },

      error: (error: HttpErrorResponse) => {
        this.isSaving = false;
        this.formError = this.describeError(error, 'The field could not be saved.');
      }

    });
  }

  async deleteField(field: Field): Promise<void> {
    if (this.deletingFieldId !== null || this.isSaving || field.ownerId !== this.authService.getUserId()) { return; }

    const confirmed = await this.confirmation.confirm({
      title: 'Delete field?',
      question: 'This removes the field permanently. You cannot undo it.',
      entity: field.name,
      detail: field.location || undefined,
      confirmLabel: 'Delete field',
      destructive: true
    });

    if (!confirmed) {
      return;
    }

    this.actionError = '';
    this.deletingFieldId = field.id;

    this.fieldService.deleteField(field.id).subscribe({

      next: () => {
        this.deletingFieldId = null;
        this.fields = this.fields.filter(item => item.id !== field.id);
      },

      error: (error: HttpErrorResponse) => {
        this.deletingFieldId = null;
        this.actionError = this.describeError(error, 'The field could not be deleted.');
      }

    });
  }

  // ------------------------------------------------------------ booking status

  approveBooking(booking: Booking): void {
    this.changeStatus(booking, 'APPROVED');
  }

  rejectBooking(booking: Booking): void {
    this.changeStatus(booking, 'REJECTED');
  }

  private async changeStatus(booking: Booking, status: 'APPROVED' | 'REJECTED'): Promise<void> {

    if (this.updatingBookingId !== null || booking.status !== 'PENDING') {
      return;
    }
    const approving = status === 'APPROVED';
    const action = approving ? 'Approve' : 'Reject';
    if (!await this.confirmation.confirm({
      title: `${action} booking?`,
      question: approving ? 'Confirm this time slot for the player.' : 'The player will see this request as rejected.',
      entity: booking.fieldName || 'Field booking',
      detail: `Booking #${booking.id} · Player #${booking.playerId} · ${this.formatDate(booking.bookingDate)} · ${this.formatTime(booking.startTime)} to ${this.formatTime(booking.endTime)}`,
      confirmLabel: `${action} booking`,
      destructive: !approving
    })) {
      return;
    }
    this.actionError = '';
    this.updatingBookingId = booking.id;

    this.bookingService.updateStatus(booking.id, status).subscribe({

      next: (updated) => {
        this.updatingBookingId = null;
        if (updated?.id !== booking.id || updated.status?.toUpperCase() !== status) {
          this.actionError = 'The server did not confirm the new booking status. Refresh and check before trying again.';
          return;
        }
        this.bookings = this.bookings.map(item => item.id === booking.id ? { ...item, status } : item);
      },

      error: (error: HttpErrorResponse) => {
        this.updatingBookingId = null;
        this.actionError = this.describeError(error, 'The booking status could not be changed.');
      }

    });
  }

  // ----------------------------------------------------------------- helpers

  formatDate(value: string): string {

    if (!value) {
      return 'Date to be confirmed';
    }

    const parts = value.split('-');

    if (parts.length !== 3) {
      return value;
    }

    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    return isNaN(date.getTime())
      ? value
      : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  formatTime(value: string): string {
    return value ? value.slice(0, 5) : '';
  }

  statusClass(status: string): string {
    return (status || 'PENDING').toLowerCase();
  }

  private describeError(error: HttpErrorResponse, fallback: string): string {

    if (error.status === 0) {
      return 'Could not reach the server. Check your connection and try again.';
    }

    if (error.status === 403) {
      return 'This account is not allowed to do that.';
    }

    if (error.status === 401) {
      return 'Your session ended. Please sign in again.';
    }

    if (error.status === 409 && error.error?.message === 'Cannot delete this field because it has bookings') {
      return 'Cannot delete this field because it has bookings';
    }
    if (error.status === 404) {
      return 'This item no longer exists. Refresh the dashboard.';
    }

    return fallback;
  }

}
