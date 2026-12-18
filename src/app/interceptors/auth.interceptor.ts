import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/**
 * Adds the JWT to authenticated API requests and signs the user out
 * when the backend answers 401 (expired or invalid token).
 */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {

    // A previous session must not block the public login or registration calls.
    const path = request.url.split(/[?#]/, 1)[0];
    const isAuthCall = path.endsWith('/auth/login') || path.endsWith('/users/register');
    const token = isAuthCall ? null : this.authService.getToken();

    const authRequest = token
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

    return next.handle(authRequest).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 401 && !isAuthCall) {
          this.authService.logout();

          const current = this.router.url;

          if (current.indexOf('/login') !== 0) {
            this.router.navigate(['/login'], {
              queryParams: { returnUrl: current }
            });
          }
        }

        return throwError(() => error);
      })
    );
  }
}
