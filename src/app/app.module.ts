import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';

// Lucide Icons
import {
  LucideAngularModule,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  Ban,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Trophy,
  UserRound,
  Users,
  Wallet,
  X
} from 'lucide-angular';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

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

import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ConfirmationDialogComponent } from './components/confirmation-dialog.component';

import { AuthInterceptor } from './interceptors/auth.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
    LoginComponent,
    RegisterComponent,
    FieldsComponent,
    FieldDetailsComponent,
    MyBookingsComponent,
    OwnerDashboardComponent,
    AdminDashboardComponent,
    NotFoundComponent,
    ErrorComponent,
    NavbarComponent,
    FooterComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule,
    ConfirmationDialogComponent,

    // Register the Lucide icons used across the app
    LucideAngularModule.pick({
      ArrowLeft,
      ArrowRight,
      ArrowUpDown,
      Ban,
      Building2,
      CalendarDays,
      Check,
      ChevronLeft,
      ChevronRight,
      CircleAlert,
      CircleCheck,
      Clock,
      Inbox,
      LayoutDashboard,
      LogOut,
      MapPin,
      Menu,
      Pencil,
      Plus,
      RefreshCw,
      Search,
      ShieldCheck,
      Star,
      Trash2,
      Trophy,
      UserRound,
      Users,
      Wallet,
      X
    })
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
