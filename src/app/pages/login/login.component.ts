
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, LoginRequest } from '../../services/auth.service';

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
    private router: Router
  ) { }

  login() {

    this.message = '';
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login(this.user).subscribe({

      next: (response) => {

        // Save login data using AuthService
        this.authService.saveLoginData(response);

        this.message = 'Login successful!';
        this.isLoading = false;

        console.log('Login Response:', response);

        // Navigate to home page
        this.router.navigate(['/home']);

      },

      error: (error) => {

        this.errorMessage =
          error.error?.message || 'Invalid email or password.';

        this.isLoading = false;

        console.log('Login Error:', error);

      }

    });

  }

}
