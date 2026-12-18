import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';

import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { AuthService } from '../services/auth.service';

/** Keeps a page to the roles listed in the route data, and sends everyone else to their own home. */
@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> {
    const allowed = (route.data['roles'] as string[]) || [];
    const checkRole = (role: string): boolean | UrlTree => {
      if (!this.authService.isLoggedIn()) {
        return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
      }
      return allowed.length === 0 || allowed.includes(role)
        ? true
        : this.router.parseUrl(this.authService.homeForRole(role));
    };

    // Refresh the navigation role. The server always enforces permissions independently.
    return this.authService.refreshProfile(true).pipe(
      map(user => checkRole(user?.role || this.authService.getRole())),
      catchError(() => of(this.authService.getToken() ? checkRole(this.authService.getRole()) : false))
    );
  }
}
