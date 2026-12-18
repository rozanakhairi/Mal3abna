
import { Component } from '@angular/core';
import { AuthService, RegisterRequest } from '../../services/auth.service';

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

  message = '';
  errorMessage = '';
  isLoading = false;

  constructor(private authService: AuthService) { }

  register() {

    this.message = '';
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.register(this.user).subscribe({

      next: (response) => {
        this.message = 'Account created successfully!';
        this.isLoading = false;

        console.log('Registered User:', response);
      },

      error: (error) => {
        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again.';

        this.isLoading = false;

        console.log('Registration Error:', error);
      }

    });

  }

}
