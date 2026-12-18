import { Component } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { LoginRequest } from '../../models/user.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  user: LoginRequest = {
    email: '',
    password: ''
  };

  message = '';
  errorMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    // A message handed over by the register page, e.g. after a manual sign-in is needed
    const incoming = this.route.snapshot.queryParamMap.get('message');
    if (this.route.snapshot.queryParamMap.has('inactive')) {
      this.errorMessage = 'Your account is not active. Sign in to check its current status.';
    } else if (this.route.snapshot.queryParamMap.has('expired')) {
      this.errorMessage = 'Your session ended. Please sign in again.';
    }

    if (incoming) {
      this.message = incoming;
    }
  }

  login(): void {
    if (this.isLoading) { return; }

    this.message = '';
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login(this.user).subscribe({

      next: (response) => {

        this.isLoading = false;
        if (!response?.token || !response.role) {
          this.errorMessage = 'The server did not confirm your sign-in. Try again.';
          return;
        }
        this.authService.saveLoginData(response);

        // Go back where the visitor was headed, otherwise to the page for their role
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        const target = returnUrl && returnUrl.charAt(0) === '/'
          ? returnUrl
          : this.authService.homeForRole(response.role);

        this.router.navigateByUrl(target);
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

    if (error.status === 401) {
      return 'Invalid email or password.';
    }

    const body = error.error;
    if (error.status === 403) {
      if (body?.message === 'Your owner account is waiting for admin approval') {
        return 'Your owner account is waiting for admin approval. You can sign in after it is approved.';
      }
      if (body?.message === 'Your account has been suspended') {
        return 'Your account has been suspended. Contact the site admin if you think this is a mistake.';
      }
      return 'Your account is not active. Contact the site admin if you need help.';
    }

    if (error.status === 400) {
      return 'Could not sign in right now. Check your details and try again.';
    }

    return 'Login failed. Please check your email and password.';
  }

}
