import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';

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

  canActivate(route: ActivatedRouteSnapshot): boolean {

    const allowed = (route.data['roles'] as string[]) || [];
    const role = this.authService.getRole();

    if (allowed.length === 0 || allowed.indexOf(role) !== -1) {
      return true;
    }

    this.router.navigate([this.authService.homeForRole(role)]);

    return false;
  }
}
