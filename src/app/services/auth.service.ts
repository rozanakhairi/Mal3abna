
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';

// Data sent to the backend during registration
export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: string;
}

// Data returned after successful registration
export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

// Data sent during login
export interface LoginRequest {
  email: string;
  password: string;
}

// Data returned after successful login
export interface LoginResponse {
  token: string;
  email: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:8080/api';

  // Check if a token already exists
  private loggedIn = new BehaviorSubject<boolean>(
    !!localStorage.getItem('token')
  );

  // Observable used by other components
  isLoggedIn$ = this.loggedIn.asObservable();

  constructor(private http: HttpClient) { }

  // Register a new user
  register(user: RegisterRequest): Observable<UserResponse> {
    return this.http.post<UserResponse>(
      `${this.apiUrl}/users/register`,
      user
    );
  }

  // Login an existing user
  login(user: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/auth/login`,
      user
    );
  }

  // Save login data
  saveLoginData(response: LoginResponse) {
    localStorage.setItem('token', response.token);
    localStorage.setItem('email', response.email);
    localStorage.setItem('role', response.role);

    this.loggedIn.next(true);
  }

  // Logout user
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('role');

    this.loggedIn.next(false);
  }

}
