import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AssignmentDto, AssignmentCreateDto, SubmissionDto, SubmissionCreateDto, GradeDto } from '../models/assignment.model';

@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private apiUrl = `${environment.apiUrl}/assignments`;

  constructor(private http: HttpClient) {}

  create(dto: AssignmentCreateDto): Observable<AssignmentDto> {
    return this.http.post<AssignmentDto>(this.apiUrl, dto);
  }

  getById(id: string): Observable<AssignmentDto> {
    return this.http.get<AssignmentDto>(`${this.apiUrl}/${id}`);
  }

  getByClass(classId: string): Observable<AssignmentDto[]> {
    return this.http.get<AssignmentDto[]>(`${this.apiUrl}/class/${classId}`);
  }

  update(id: string, dto: AssignmentCreateDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  submit(dto: SubmissionCreateDto): Observable<SubmissionDto> {
    return this.http.post<SubmissionDto>(`${this.apiUrl}/submit`, dto);
  }

  getSubmissions(assignmentId: string): Observable<SubmissionDto[]> {
    console.log('📤 Fetching submissions for assignment:', assignmentId);
    const url = `${this.apiUrl}/${assignmentId}/submissions`;
    console.log('🔗 API URL:', url);
    return this.http.get<SubmissionDto[]>(url);
  }

  getStudentSubmissions(studentId: string): Observable<SubmissionDto[]> {
    return this.http.get<SubmissionDto[]>(`${this.apiUrl}/student/${studentId}/submissions`);
  }

  grade(dto: GradeDto): Observable<any> {
    return this.http.post(`${this.apiUrl}/grade`, dto);
  }
}
