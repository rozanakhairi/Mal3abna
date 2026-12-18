
import { Component } from '@angular/core';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent {

  users = [
    {
      name: 'Mohamed Ahmed',
      email: 'mohamed@email.com',
      role: 'PLAYER',
      status: 'Active'
    },
    {
      name: 'Ahmed Ali',
      email: 'ahmed@email.com',
      role: 'OWNER',
      status: 'Active'
    },
    {
      name: 'Omar Hassan',
      email: 'omar@email.com',
      role: 'PLAYER',
      status: 'Active'
    }
  ];

  totalOwners = 25;
  totalFields = 40;
  totalBookings = 85;

  get totalUsers() {
    return this.users.length;
  }

}
