import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const requiredRole: string = route.data['role'];
    const userRole = this.authService.getRole();

    if (userRole === requiredRole) {
      return true;
    }

    // Redirect to appropriate dashboard
    if (userRole === 'Teacher') {
      this.router.navigate(['/teacher/dashboard']);
    } else if (userRole === 'Student') {
      this.router.navigate(['/student/dashboard']);
    } else {
      this.router.navigate(['/login']);
    }
    return false;
  }
}
