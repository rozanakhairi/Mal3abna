import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { FieldsComponent } from './pages/fields/fields.component';
import { FieldDetailsComponent } from './pages/field-details/field-details.component';
import { MyBookingsComponent } from './pages/my-bookings/my-bookings.component';
import { OwnerDashboardComponent } from './pages/owner-dashboard/owner-dashboard.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ErrorComponent } from './pages/error/error.component';

import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';

const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  { path: 'home', component: HomeComponent, title: 'Malabna - Book Sports Fields' },
  { path: 'login', component: LoginComponent, title: 'Login - Malabna' },
  { path: 'register', component: RegisterComponent, title: 'Create Account - Malabna' },
  { path: 'fields', component: FieldsComponent, title: 'Fields - Malabna' },

  // Field Details Page
  { path: 'field-details/:id', component: FieldDetailsComponent, title: 'Field Details - Malabna' },

  {
    path: 'my-bookings',
    component: MyBookingsComponent,
    canActivate: [AuthGuard],
    title: 'My Bookings - Malabna'
  },
  {
    path: 'owner-dashboard',
    component: OwnerDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['OWNER'] },
    title: 'Owner Dashboard - Malabna'
  },
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['ADMIN'] },
    title: 'Admin Dashboard - Malabna'
  },

  { path: 'error', component: ErrorComponent, title: 'Something went wrong - Malabna' },

  // Anything else is a missing page, with the navbar and footer kept in place
  { path: '**', component: NotFoundComponent, title: 'Page not found - Malabna' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
