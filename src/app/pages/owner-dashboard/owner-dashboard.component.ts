
import { Component } from '@angular/core';

@Component({
  selector: 'app-owner-dashboard',
  templateUrl: './owner-dashboard.component.html',
  styleUrls: ['./owner-dashboard.component.css']
})
export class OwnerDashboardComponent {

  fields = [
    {
      name: 'Football Field',
      location: 'Assiut',
      price: 500
    },
    {
      name: 'Basketball Court',
      location: 'Assiut',
      price: 300
    }
  ];

  bookings = [
    {
      customerName: 'Mohamed Ahmed',
      fieldName: 'Football Field',
      date: 'December 20, 2026',
      time: '06:00 PM - 07:00 PM',
      status: 'Pending'
    },
    {
      customerName: 'Ahmed Ali',
      fieldName: 'Basketball Court',
      date: 'December 22, 2026',
      time: '05:00 PM - 06:00 PM',
      status: 'Pending'
    }
  ];

  get totalBookings() {
    return this.bookings.length;
  }

  get pendingRequests() {
    return this.bookings.filter(
      booking => booking.status === 'Pending'
    ).length;
  }

  approveBooking(booking: any) {
    booking.status = 'Approved';
  }

  rejectBooking(booking: any) {
    booking.status = 'Rejected';
  }

}
