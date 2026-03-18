import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient, private router: Router) {}

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => this.saveSession(res))
    );
  }

  register(data: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  logout(): void {
    localStorage.clear();
    this.router.navigate(['/auth/login']);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    // Check expiry
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('sc_token');
  }

  getRole(): string | null {
    return localStorage.getItem('sc_role');
  }

  getUserId(): string | null {
    return localStorage.getItem('sc_userId');
  }

  getFullName(): string | null {
    return localStorage.getItem('sc_fullName');
  }

  getEmail(): string | null {
    return localStorage.getItem('sc_email');
  }

  isTeacher(): boolean {
    return this.getRole() === 'Teacher';
  }

  isStudent(): boolean {
    return this.getRole() === 'Student';
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem('sc_token', res.token);
    localStorage.setItem('sc_role', res.role);
    localStorage.setItem('sc_email', res.email);
    localStorage.setItem('sc_fullName', res.fullName);
    // Decode JWT to extract userId from 'sub' claim
    try {
      const payload = JSON.parse(atob(res.token.split('.')[1]));
      localStorage.setItem('sc_userId', payload.sub);
    } catch {
      console.warn('Could not decode JWT payload');
    }
  }
}
