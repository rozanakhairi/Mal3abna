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
import { environment } from '../../environments/environment';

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

    const path = request.url.split(/[?#]/, 1)[0];
    if (!path.startsWith(`${environment.apiUrl}/`)) {
      return next.handle(request);
    }
    const endpoint = path.slice(environment.apiUrl.length);
    const publicCall = endpoint === '/auth/login' || endpoint === '/users/register' ||
      (request.method === 'GET' && (/^\/fields(?:\/|$)/.test(endpoint) ||
        /^\/bookings\/field\/[^/]+\/date$/.test(endpoint)));
    const token = publicCall ? null : this.authService.getToken();

    const authRequest = token
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

    return next.handle(authRequest).pipe(
      catchError((error: HttpErrorResponse) => {

        // A late response from the previous account must not sign out the new one.
        if (token && token === this.authService.getToken()) {
          const inactive = error.status === 403 && error.error?.message === 'Your account is not active';
          if (error.status === 401 || inactive) {
            this.authService.logout();
            const current = this.router.url;
            if (!current.startsWith('/login')) {
              this.router.navigate(['/login'], {
                queryParams: inactive ? { inactive: '1' } : { returnUrl: current, expired: '1' }
              });
            }
          } else if (error.status === 403 && endpoint !== '/users/me') {
            const previousRole = this.authService.getRole();
            this.authService.refreshProfile(true).subscribe({
              next: profile => {
                if (profile && profile.role !== previousRole) {
                  const current = this.router.url;
                  if (current.startsWith('/owner-dashboard') || current.startsWith('/admin-dashboard')) {
                    this.router.navigateByUrl(this.authService.homeForRole(profile.role));
                  }
                }
              },
              // Keep the original denied request visible if the profile check also fails.
              error: () => undefined
            });
          }
        }

        return throwError(() => error);
      })
    );
  }
}
