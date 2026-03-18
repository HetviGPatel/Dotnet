import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClassDto, ClassCreateDto, ClassUpdateDto } from '../models/class.model';

@Injectable({ providedIn: 'root' })
export class ClassService {
  private apiUrl = `${environment.apiUrl}/classes`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ClassDto[]> {
    return this.http.get<ClassDto[]>(this.apiUrl);
  }

  getByTeacher(teacherId: string): Observable<ClassDto[]> {
    return this.http.get<ClassDto[]>(`${this.apiUrl}/teacher/${teacherId}`);
  }

  getByStudentUser(userId: string): Observable<ClassDto[]> {
    return this.http.get<ClassDto[]>(`${this.apiUrl}/student-user/${userId}`);
  }

  getById(id: string): Observable<ClassDto> {
    return this.http.get<ClassDto>(`${this.apiUrl}/${id}`);
  }

  create(dto: ClassCreateDto): Observable<ClassDto> {
    return this.http.post<ClassDto>(this.apiUrl, dto);
  }

  update(id: string, dto: ClassUpdateDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  addStudent(classId: string, userId: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${classId}/students/${userId}`, {});
  }

  removeStudent(classId: string, userId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${classId}/students/${userId}`);
  }

  getClassStudents(classId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${classId}/students`);
  }
}
