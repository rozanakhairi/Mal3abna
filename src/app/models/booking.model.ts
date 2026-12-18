// Shapes exchanged with the backend for bookings.

export type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface Booking {
  id: number;
  playerId: number;
  fieldId: number;
  fieldName: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: string;
}

/**
 * Body sent to POST /api/bookings.
 * The backend takes the player from the JWT, so no playerId is sent.
 */
export interface BookingRequest {
  fieldId: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
}
