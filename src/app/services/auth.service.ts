import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, map, shareReplay } from 'rxjs/operators';

import { environment } from '../../environments/environment';
import {
  CurrentUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  UserResponse
} from '../models/user.model';

const TOKEN_KEY = 'token';
const EMAIL_KEY = 'email';
const ROLE_KEY = 'role';
const USER_ID_KEY = 'userId';
const FULL_NAME_KEY = 'fullName';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = environment.apiUrl;

  private loggedIn = new BehaviorSubject<boolean>(this.hasValidToken());
  isLoggedIn$ = this.loggedIn.asObservable();

  private currentUser = new BehaviorSubject<CurrentUser | null>(this.readStoredUser());
  currentUser$ = this.currentUser.asObservable();

  private profileRequest?: { token: string; result: Observable<CurrentUser | null> };

  constructor(private http: HttpClient) { }

  // ---------------------------------------------------------------- API calls

  register(user: RegisterRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiUrl}/users/register`, user);
  }

  login(user: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, user);
  }

  /** Recover profile fields for sessions saved before login returned them. */
  refreshProfile(force = false): Observable<CurrentUser | null> {
    const token = this.getToken();
    const stored = this.readStoredUser();

    if (!token || !stored) {
      return of(null);
    }

    if (!force && stored.id !== null && stored.fullName) {
      return of(stored);
    }

    if (this.profileRequest?.token === token) {
      return this.profileRequest.result;
    }

    const result = this.http.get<UserResponse>(`${this.apiUrl}/users/me`).pipe(
      map(profile => {
        // Ignore a response from a session that has since signed out or switched accounts.
        if (token !== this.getToken()) {
          return null;
        }
        const merged: CurrentUser = {
          id: profile.id,
          email: profile.email,
          role: profile.role.toUpperCase(),
          fullName: profile.fullName
        };
        this.persist(merged);
        this.currentUser.next(merged);
        return merged;
      }),
      finalize(() => {
        if (this.profileRequest?.result === result) {
          this.profileRequest = undefined;
        }
      }),
      shareReplay(1)
    );
    this.profileRequest = { token, result };
    return result;
  }

  resolveUserId(): Observable<number | null> {
    const id = this.getUserId();
    return id !== null ? of(id) : this.refreshProfile().pipe(
      map(user => user?.id ?? null),
      catchError(() => of(null))
    );
  }

  // ------------------------------------------------------------ session state

  saveLoginData(response: LoginResponse): void {
    if (response && response.token) {
      localStorage.setItem(TOKEN_KEY, response.token);
    }

    const claims = this.decodeToken(response ? response.token : undefined);

    const user: CurrentUser = {
      id: typeof response?.id === 'number' && Number.isSafeInteger(response.id) && response.id > 0
        ? response.id
        : null,
      email: (response && response.email) || this.stringClaim(claims, 'sub'),
      role: ((response && response.role) || this.stringClaim(claims, 'role')).toUpperCase(),
      fullName: (response && response.fullName) || null
    };

    this.persist(user);
    this.loggedIn.next(true);
    this.currentUser.next(user);

    if (user.id === null || !user.fullName) {
      this.refreshProfile().pipe(catchError(() => of(null))).subscribe();
    }
  }

  /** The booking API derives playerId from the same signed-in account as the request. */
  rememberBookingPlayerId(playerId: number, requestToken: string | null): void {
    if (!requestToken || requestToken !== this.getToken() ||
        !Number.isSafeInteger(playerId) || playerId <= 0) {
      return;
    }
    const user = this.readStoredUser();
    if (user?.role === 'PLAYER') {
      const updated = { ...user, id: playerId };
      this.persist(updated);
      this.currentUser.next(updated);
    }
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(USER_ID_KEY);
    localStorage.removeItem(FULL_NAME_KEY);

    this.loggedIn.next(false);
    this.currentUser.next(null);
  }

  // ---------------------------------------------------------------- accessors

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getRole(): string {
    return (localStorage.getItem(ROLE_KEY) || '').toUpperCase();
  }

  getEmail(): string {
    return localStorage.getItem(EMAIL_KEY) || '';
  }

  getUserId(): number | null {
    const raw = localStorage.getItem(USER_ID_KEY);
    if (!raw) {
      return null;
    }
    const parsed = Number(raw);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }

  getFullName(): string | null {
    return localStorage.getItem(FULL_NAME_KEY);
  }

  isLoggedIn(): boolean {
    return this.hasValidToken();
  }

  hasRole(roles: string[]): boolean {
    const role = this.getRole();
    return roles.map(r => r.toUpperCase()).indexOf(role) !== -1;
  }

  /** Where a role belongs after signing in. */
  homeForRole(role?: string): string {
    const value = (role || this.getRole()).toUpperCase();
    if (value === 'ADMIN') {
      return '/admin-dashboard';
    }
    if (value === 'OWNER') {
      return '/owner-dashboard';
    }
    return '/home';
  }

  // ------------------------------------------------------------------ helpers

  private persist(user: CurrentUser): void {
    localStorage.setItem(EMAIL_KEY, user.email || '');
    localStorage.setItem(ROLE_KEY, user.role || '');

    if (user.id !== null) {
      localStorage.setItem(USER_ID_KEY, String(user.id));
    } else {
      localStorage.removeItem(USER_ID_KEY);
    }

    if (user.fullName) {
      localStorage.setItem(FULL_NAME_KEY, user.fullName);
    } else {
      localStorage.removeItem(FULL_NAME_KEY);
    }
  }

  private readStoredUser(): CurrentUser | null {
    if (!this.hasValidToken()) {
      return null;
    }

    return {
      id: this.getUserId(),
      email: this.getEmail(),
      role: this.getRole(),
      fullName: this.getFullName()
    };
  }

  private hasValidToken(): boolean {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
      return false;
    }

    const claims = this.decodeToken(token);

    if (!claims || claims['exp'] === undefined) {
      return true;
    }

    const expiresAt = Number(claims['exp']) * 1000;
    return !isNaN(expiresAt) && expiresAt > Date.now();
  }

  private stringClaim(claims: { [key: string]: unknown } | null, key: string): string {
    if (!claims) {
      return '';
    }

    const value = claims[key];
    return typeof value === 'string' ? value : '';
  }

  private decodeToken(token?: string): { [key: string]: unknown } | null {
    const value = token || localStorage.getItem(TOKEN_KEY);

    if (!value) {
      return null;
    }

    const parts = value.split('.');

    if (parts.length < 2) {
      return null;
    }

    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const binary = atob(padded);
      let json = '';

      for (let i = 0; i < binary.length; i++) {
        json += '%' + ('00' + binary.charCodeAt(i).toString(16)).slice(-2);
      }

      return JSON.parse(decodeURIComponent(json)) as { [key: string]: unknown };
    } catch {
      return null;
    }
  }
}
