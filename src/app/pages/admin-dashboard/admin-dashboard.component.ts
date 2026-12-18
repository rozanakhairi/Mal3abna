import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { Booking } from '../../models/booking.model';
import { Field } from '../../models/field.model';
import { AccountStatus, User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';
import { ConfirmationDialogService } from '../../components/confirmation-dialog.component';
import { AdminService, AdminStats } from '../../services/admin.service';

type Tab = 'users' | 'fields' | 'bookings';
type DashboardPart = 'stats' | Tab;

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {

  stats: AdminStats = {
    totalUsers: 0,
    totalFields: 0,
    totalBookings: 0
  };

  users: User[] = [];
  fields: Field[] = [];
  bookings: Booking[] = [];

  activeTab: Tab = 'users';

  isLoading = false;
  dataErrors: Record<DashboardPart, string> = { stats: '', users: '', fields: '', bookings: '' };
  actionMessage = '';
  actionError = '';

  // Table controls
  sortColumn = 'fullName';
  sortDirection: 1 | -1 = 1;
  page = 1;
  pageSize = 8;

  updatingUserId: number | null = null;
  updatingBookingId: number | null = null;

  readonly roles = ['PLAYER', 'OWNER', 'ADMIN'];

  readonly accountStatuses: AccountStatus[] = ['ACTIVE', 'PENDING', 'SUSPENDED'];

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private bookingService: BookingService,
    private confirmation: ConfirmationDialogService
  ) { }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    if (this.isLoading || this.updatingUserId !== null || this.updatingBookingId !== null) { return; }
    this.isLoading = true;
    this.dataErrors = { stats: '', users: '', fields: '', bookings: '' };

    forkJoin([
      this.loadPart(this.adminService.getStats(), 'stats'),
      this.loadPart(this.adminService.getUsers(), 'users'),
      this.loadPart(this.adminService.getFields(), 'fields'),
      this.loadPart(this.adminService.getBookings(), 'bookings')
    ]).subscribe(([stats, users, fields, bookings]) => {
      this.isLoading = false;
      if (stats && [stats.totalUsers, stats.totalFields, stats.totalBookings].every(Number.isFinite)) {
        this.stats = stats;
      } else {
        this.dataErrors.stats ||= 'The server did not return totals.';
      }
      this.users = this.asList(users, 'users');
      this.fields = this.asList(fields, 'fields');
      this.bookings = this.asList(bookings, 'bookings').map(booking => ({
        ...booking,
        status: (booking.status || 'PENDING').toUpperCase()
      }));
    });
  }

  private loadPart<T>(request: Observable<T>, part: DashboardPart): Observable<T | null> {
    return request.pipe(catchError((error: HttpErrorResponse) => {
      this.dataErrors[part] = this.describeError(error, `Unable to load ${part === 'stats' ? 'totals' : part}.`);
      return of(null);
    }));
  }

  private asList<T>(response: T[] | null, part: Tab): T[] {
    if (Array.isArray(response)) { return response; }
    this.dataErrors[part] ||= `The server did not return a ${part} list.`;
    return [];
  }

  // ------------------------------------------------------------------- stats

  /** The dashboard endpoint has no owners count, so it comes from the users list. */
  get totalOwners(): number {
    return this.users.filter(user => (user.role || '').toUpperCase() === 'OWNER').length;
  }

  // --------------------------------------------------------------- tab logic

  selectTab(tab: Tab): void {
    this.activeTab = tab;
    this.page = 1;
    this.sortColumn = tab === 'users' ? 'fullName' : (tab === 'fields' ? 'name' : 'bookingDate');
    this.sortDirection = 1;
  }

  sortBy(column: string): void {

    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 1 ? -1 : 1;
    } else {
      this.sortColumn = column;
      this.sortDirection = 1;
    }

    this.page = 1;
  }

  sortArrow(column: string): string {
    if (this.sortColumn !== column) {
      return '';
    }
    return this.sortDirection === 1 ? '↑' : '↓';
  }

  // -------------------------------------------------------------- table pages

  get sortedUsers(): User[] {
    const column = this.sortColumn;
    const direction = this.sortDirection;

    return [...this.users].sort((a, b) => {
      const left = String((a as unknown as Record<string, unknown>)[column] ?? '');
      const right = String((b as unknown as Record<string, unknown>)[column] ?? '');
      return left.localeCompare(right, undefined, { numeric: true }) * direction;
    });
  }

  get pagedUsers(): User[] {
    const start = (this.page - 1) * this.pageSize;
    return this.sortedUsers.slice(start, start + this.pageSize);
  }

  get sortedFields(): Field[] {
    const column = this.sortColumn;
    const direction = this.sortDirection;

    return [...this.fields].sort((a, b) => {
      const left = String((a as unknown as Record<string, unknown>)[column] ?? '');
      const right = String((b as unknown as Record<string, unknown>)[column] ?? '');
      return left.localeCompare(right, undefined, { numeric: true }) * direction;
    });
  }

  get pagedFields(): Field[] {
    const start = (this.page - 1) * this.pageSize;
    return this.sortedFields.slice(start, start + this.pageSize);
  }

  get sortedBookings(): Booking[] {
    const column = this.sortColumn;
    const direction = this.sortDirection;

    return [...this.bookings].sort((a, b) => {
      const left = String((a as unknown as Record<string, unknown>)[column] ?? '');
      const right = String((b as unknown as Record<string, unknown>)[column] ?? '');
      return left.localeCompare(right, undefined, { numeric: true }) * direction;
    });
  }

  get pagedBookings(): Booking[] {
    const start = (this.page - 1) * this.pageSize;
    return this.sortedBookings.slice(start, start + this.pageSize);
  }

  get totalRows(): number {
    if (this.activeTab === 'users') {
      return this.users.length;
    }
    if (this.activeTab === 'fields') {
      return this.fields.length;
    }
    return this.bookings.length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalRows / this.pageSize));
  }

  previousPage(): void {
    if (this.page > 1) {
      this.page--;
    }
  }

  nextPage(): void {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  // ------------------------------------------------------------- user actions

  changeRole(user: User, role: string): void {

    this.actionMessage = '';
    this.actionError = '';

    if (role === user.role || this.updatingUserId !== null || this.isOwnAccount(user)) {
      return;
    }

    this.updatingUserId = user.id;

    this.adminService.updateUser({ ...user, role }).subscribe({

      next: (updated) => {
        this.updatingUserId = null;
        this.users = this.users.map(item => item.id === user.id
          ? { ...item, role: updated && updated.role ? updated.role : role }
          : item);
        this.actionMessage = `${user.fullName || user.email} is now ${(updated && updated.role) || role}.`;
      },

      error: (error: HttpErrorResponse) => {
        this.updatingUserId = null;
        this.actionError = this.describeError(error, 'The role could not be changed.');
        this.loadAll();
      }

    });
  }

  isOwnAccount(user: User): boolean {
    return this.authService.getUserId() === user.id ||
      this.authService.getEmail().toLowerCase() === user.email.toLowerCase();
  }

  async changeAccountStatus(user: User, select: HTMLSelectElement): Promise<void> {
    const status = this.accountStatuses.find(value => value === select.value);
    // Keep the screen on the last confirmed value until the server saves the change.
    select.value = user.status || '';
    if (!status || status === user.status || this.updatingUserId !== null || this.isOwnAccount(user)) {
      return;
    }
    if (status === 'SUSPENDED' && !await this.confirmation.confirm({
      title: 'Suspend account?',
      question: 'This person will not be able to sign in until their account is reactivated.',
      entity: user.fullName || user.email,
      detail: user.fullName ? user.email : undefined,
      confirmLabel: 'Suspend account',
      destructive: true
    })) {
      return;
    }

    this.actionError = '';
    this.actionMessage = '';
    this.updatingUserId = user.id;
    this.adminService.updateUserStatus(user.id, status).subscribe({
      next: updated => {
        this.updatingUserId = null;
        this.users = this.users.map(item => item.id === user.id ? { ...item, status: updated.status } : item);
        this.actionMessage = `${user.fullName || user.email}: ${updated.status?.toLowerCase() || 'status updated'}.`;
      },
      error: (error: HttpErrorResponse) => {
        this.updatingUserId = null;
        this.actionError = this.describeError(error, 'The account status could not be changed. Try again.');
      }
    });
  }

  async deleteUser(user: User): Promise<void> {
    if (this.isOwnAccount(user) || this.updatingUserId !== null) { return; }

    const confirmed = await this.confirmation.confirm({
      title: 'Delete account?',
      question: 'This removes the account permanently. You cannot undo it.',
      entity: user.fullName || user.email,
      detail: user.fullName ? user.email : undefined,
      confirmLabel: 'Delete account',
      destructive: true
    });

    if (!confirmed) {
      return;
    }

    this.actionMessage = '';
    this.actionError = '';

    this.updatingUserId = user.id;
    this.adminService.deleteUser(user.id).subscribe({

      next: () => {
        this.updatingUserId = null;
        this.users = this.users.filter(item => item.id !== user.id);
        this.actionMessage = `${user.fullName || user.email} was deleted.`;
      },

      error: (error: HttpErrorResponse) => {
        this.updatingUserId = null;
        this.actionError = this.describeError(error, 'The account could not be deleted.');
      }

    });
  }

  async changeBookingStatus(booking: Booking, status: 'APPROVED' | 'REJECTED'): Promise<void> {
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

    this.actionMessage = '';
    this.actionError = '';
    this.updatingBookingId = booking.id;
    this.bookingService.updateStatus(booking.id, status).subscribe({
      next: updated => {
        this.updatingBookingId = null;
        if (updated?.id !== booking.id || updated.status?.toUpperCase() !== status) {
          this.actionError = 'The server did not confirm the new booking status. Refresh and check before trying again.';
          return;
        }
        this.bookings = this.bookings.map(item => item.id === booking.id ? { ...item, status } : item);
        this.actionMessage = `Booking #${booking.id} ${status.toLowerCase()}.`;
      },
      error: (error: HttpErrorResponse) => {
        this.updatingBookingId = null;
        this.actionError = this.describeError(error, 'The booking status could not be changed. Try again.');
      }
    });
  }

  // ----------------------------------------------------------------- helpers

  formatDate(value: string): string {

    if (!value) {
      return '-';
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
    return value ? value.slice(0, 5) : '-';
  }

  statusClass(status: string): string {
    return (status || 'PENDING').toLowerCase();
  }

  private describeError(error: HttpErrorResponse, fallback: string): string {

    if (error.status === 0) {
      return 'Could not reach the server. Check your connection and try again.';
    }

    if (error.status === 403) {
      return 'This account does not have permission for that action.';
    }

    if (error.status === 401) {
      return 'Your session ended. Please sign in again.';
    }

    if (error.status === 409) {
      if (error.error?.message === 'Cannot delete this owner because they still have fields') {
        return 'Cannot delete this owner because they still have fields.';
      }
      if (error.error?.message === 'Cannot delete this player because they still have bookings') {
        return 'Cannot delete this player because they still have bookings.';
      }
    }

    return fallback;
  }

}
