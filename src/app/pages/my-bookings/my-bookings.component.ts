
import { Component } from '@angular/core';

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.component.html',
  styleUrls: ['./my-bookings.component.css']
})
export class MyBookingsComponent {

  bookings = [
    {
      fieldName: 'Football Field',
      location: 'Assiut',
      date: 'December 20, 2026',
      time: '06:00 PM - 07:00 PM',
      status: 'Pending'
    },
    {
      fieldName: 'Basketball Court',
      location: 'Assiut',
      date: 'December 22, 2026',
      time: '05:00 PM - 06:00 PM',
      status: 'Approved'
    },
    {
      fieldName: 'Tennis Court',
      location: 'Assiut',
      date: 'December 25, 2026',
      time: '07:00 PM - 08:00 PM',
      status: 'Rejected'
    }
  ];

  get totalBookings() {
    return this.bookings.length;
  }

  get pendingBookings() {
    return this.bookings.filter(
      booking => booking.status === 'Pending'
    ).length;
  }

  get approvedBookings() {
    return this.bookings.filter(
      booking => booking.status === 'Approved'
    ).length;
  }

}
