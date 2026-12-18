
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// Lucide Icons
import {
  LucideAngularModule,
  MapPin,
  CalendarDays,
  Wallet,
  CircleCheck,
  Trophy
} from 'lucide-angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { HomeComponent } from './pages/home/home.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { FieldsComponent } from './pages/fields/fields.component';
import { MyBookingsComponent } from './pages/my-bookings/my-bookings.component';
import { OwnerDashboardComponent } from './pages/owner-dashboard/owner-dashboard.component';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';

import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { FieldDetailsComponent } from './pages/field-details/field-details.component';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    FieldsComponent,
    MyBookingsComponent,
    OwnerDashboardComponent,
    AdminDashboardComponent,
    NavbarComponent,
    FooterComponent,
    FieldDetailsComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,

    // Register Lucide icons
    LucideAngularModule.pick({
      MapPin,
      CalendarDays,
      Wallet,
      CircleCheck,
      Trophy
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
