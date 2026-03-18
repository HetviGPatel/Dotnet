import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserSearchResult {
  id: string;
  fullName: string;
  email: string;
  department?: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  searchUsers(email?: string, name?: string): Observable<UserSearchResult[]> {
    let params = new HttpParams();
    if (email) params = params.set('email', email);
    if (name) params = params.set('name', name);
    
    return this.http.get<UserSearchResult[]>(`${this.apiUrl}/search`, { params });
  }

  addStudentByEmail(classId: string, email: string, rollNumber: string, fullName?: string, department?: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/add-student-by-email`, {
      classId,
      email,
      rollNumber,
      fullName,
      department
    });
  }

  uploadStudentsExcel(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/upload-students-excel`, formData);
  }
}