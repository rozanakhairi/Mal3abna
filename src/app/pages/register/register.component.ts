import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { RegisterRequest } from '../../models/user.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {

  user: RegisterRequest = {
    fullName: '',
    email: '',
    phone: '',
    password: '',
    role: 'PLAYER'
  };

  confirmPassword = '';

  message = '';
  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  register(): void {
    if (this.isLoading) { return; }

    this.message = '';
    this.errorMessage = '';

    if (this.user.password !== this.confirmPassword) {
      this.errorMessage = 'The two passwords do not match.';
      return;
    }

    const accountInput = { ...this.user, email: this.user.email.trim(), fullName: this.user.fullName.trim(), phone: this.user.phone.trim() };
    if (!accountInput.fullName || !accountInput.phone) {
      this.errorMessage = 'Enter your name and phone number.';
      return;
    }
    this.isLoading = true;

    this.authService.register(accountInput).subscribe({

      next: (account) => {
        if (!account || !Number.isSafeInteger(account.id) || account.id <= 0) {
          this.isLoading = false;
          this.errorMessage = 'The server did not confirm your new account. Try signing in before registering again.';
          return;
        }
        if (account.status === 'PENDING') {
          this.isLoading = false;
          this.router.navigate(['/login'], {
            queryParams: { message: 'Owner account created. It is waiting for admin approval. You can sign in after it is approved.' }
          });
          return;
        }
        // Active accounts can sign in straight away.
        this.authService.login({
          email: accountInput.email,
          password: accountInput.password
        }).subscribe({

          next: (response) => {
            this.isLoading = false;
            if (!response?.token || !response.role) {
              this.router.navigate(['/login'], { queryParams: { message: 'Account created. Please sign in.' } });
              return;
            }
            this.authService.saveLoginData(response);
            this.router.navigateByUrl(this.authService.homeForRole(response.role));
          },

          error: () => {
            this.isLoading = false;
            this.router.navigate(['/login'], {
              queryParams: { message: 'Account created. Please sign in.' }
            });
          }

        });
      },

      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        this.errorMessage = this.describeError(error);
      }

    });
  }

  private describeError(error: HttpErrorResponse): string {

    if (error.status === 0) {
      return 'Could not reach the server. Check your connection and try again.';
    }

    if (error.status === 409) {
      return error.error?.message === 'Email already exists'
        ? 'This email is already registered. Try signing in instead.'
        : 'Could not create this account. Try signing in if you already registered.';
    }

    return 'Registration failed. Please check your details and try again.';
  }

}
