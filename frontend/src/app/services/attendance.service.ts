import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError, forkJoin } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AttendanceDto, AttendanceMarkDto, AttendanceSummaryDto, StudentWithAttendanceDto } from '../models/attendance.model';

@Injectable({ providedIn: 'root' })
export class AttendanceService {
  private apiUrl = `${environment.apiUrl}/attendance`;

  constructor(private http: HttpClient) {}

  markAttendance(dto: AttendanceMarkDto): Observable<any> {
    console.log('📤 Service sending to backend:', dto);
    return this.http.post(`${this.apiUrl}/mark`, dto)
      .pipe(catchError(this.handleError));
  }

  markBulkAttendance(attendanceList: AttendanceMarkDto[]): Observable<any> {
    console.log('📤 Service sending bulk attendance to backend:', attendanceList);
    return this.http.post(`${this.apiUrl}/mark-bulk`, attendanceList)
      .pipe(catchError(this.handleError));
  }

  getStudentsWithAttendance(classId: string, date: string): Observable<StudentWithAttendanceDto[]> {
    return this.http.get<StudentWithAttendanceDto[]>(`${this.apiUrl}/class/${classId}/students-with-attendance/${date}`)
      .pipe(catchError(this.handleError));
  }

  getByClassAndDate(classId: string, date: string): Observable<AttendanceDto[]> {
    return this.http.get<AttendanceDto[]>(`${this.apiUrl}/class/${classId}/date/${date}`)
      .pipe(catchError(this.handleError));
  }

  getStudentSummary(studentId: string, classId: string): Observable<AttendanceSummaryDto> {
    return this.http.get<AttendanceSummaryDto>(`${this.apiUrl}/student/${studentId}/summary/${classId}`)
      .pipe(catchError(this.handleError));
  }

  getByStudent(studentId: string): Observable<AttendanceDto[]> {
    return this.http.get<AttendanceDto[]>(`${this.apiUrl}/student/${studentId}`)
      .pipe(catchError(this.handleError));
  }

  exportClassAttendanceExcel(classId: string, startDate?: string, endDate?: string): Observable<Blob> {
    let url = `${this.apiUrl}/export/class/${classId}`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    return this.http.get(url, { responseType: 'blob' })
      .pipe(catchError(this.handleError));
  }

  exportClassAttendanceCSV(classId: string, startDate?: string, endDate?: string): Observable<Blob> {
    let url = `${this.apiUrl}/export/class/${classId}/csv`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    return this.http.get(url, { responseType: 'blob' })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    console.error('🚨 BACKEND ERROR DETAILS:', {
      status: error.status,
      message: error.message,
      error: error.error,
      url: error.url
    });

    let msg = 'Operation failed';
    if (error.status === 400) {
      msg = error.error?.message || 'Invalid data format';
    } else if (error.status === 401) {
      msg = 'Unauthorized access';
    } else if (error.status === 500) {
      msg = error.error?.message || 'Server error occurred';
    }
    
    return throwError(() => new Error(msg));
  }
}
