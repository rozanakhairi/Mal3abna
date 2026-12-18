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

    this.message = '';
    this.errorMessage = '';

    if (this.user.password !== this.confirmPassword) {
      this.errorMessage = 'The two passwords do not match.';
      return;
    }

    this.isLoading = true;

    this.authService.register(this.user).subscribe({

      next: (account) => {
        if (account.status === 'PENDING') {
          this.isLoading = false;
          this.router.navigate(['/login'], {
            queryParams: { message: 'Owner account created. It is waiting for admin approval. You can sign in after it is approved.' }
          });
          return;
        }
        // Active accounts can sign in straight away.
        this.authService.login({
          email: this.user.email,
          password: this.user.password
        }).subscribe({

          next: (response) => {
            this.authService.saveLoginData(response);
            this.isLoading = false;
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
      return 'This email is already registered. Try signing in instead.';
    }

    const body = error.error;

    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message) {
      return body.message;
    }

    return 'Registration failed. Please check your details and try again.';
  }

}
