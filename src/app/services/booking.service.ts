import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { BookedSlot, Booking, BookingRequest } from '../models/booking.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  private apiUrl = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) { }

  createBooking(booking: BookingRequest): Observable<Booking> {
    return this.http.post<Booking>(this.apiUrl, booking);
  }

  getBookingsByPlayer(playerId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/player/${playerId}`);
  }

  getBookingsByOwner(ownerId: number): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/owner/${ownerId}`);
  }

  getBookingById(id: number): Observable<Booking> {
    return this.http.get<Booking>(`${this.apiUrl}/${id}`);
  }

  /** The backend reads the new status from a query parameter, not from a body. */
  updateStatus(id: number, status: 'APPROVED' | 'REJECTED'): Observable<Booking> {
    const params = new HttpParams().set('status', status);
    return this.http.patch<Booking>(`${this.apiUrl}/${id}/status`, null, { params });
  }

  /** Slots already taken for one field on one date (PENDING and APPROVED bookings). */
  getBookedSlots(fieldId: number, date: string): Observable<BookedSlot[]> {
    const params = new HttpParams().set('date', date);
    return this.http.get<BookedSlot[]>(`${this.apiUrl}/field/${fieldId}/date`, { params });
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.apiUrl);
  }

  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
