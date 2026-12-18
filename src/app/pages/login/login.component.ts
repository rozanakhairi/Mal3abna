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

    if (incoming) {
      this.message = incoming;
    }
  }

  login(): void {

    this.message = '';
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login(this.user).subscribe({

      next: (response) => {

        this.authService.saveLoginData(response);
        this.isLoading = false;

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

    if (error.status === 401 || error.status === 400) {
      return 'Invalid email or password.';
    }

    // There is no ControllerAdvice yet, so the body may be empty
    const body = error.error;

    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message) {
      return body.message;
    }

    return 'Login failed. Please check your email and password.';
  }

}
