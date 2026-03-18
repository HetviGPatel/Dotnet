import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  constructor(public authService: AuthService, private router: Router) {}

  logout(): void {
    this.authService.logout();
  }

  get isTeacher(): boolean {
    return this.authService.isTeacher();
  }

  get isStudent(): boolean {
    return this.authService.isStudent();
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get fullName(): string {
    return this.authService.getFullName() || 'User';
  }

  get role(): string {
    return this.authService.getRole() || '';
  }
}
