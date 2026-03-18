import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FileUploadService {
  private apiUrl = `${environment.apiUrl}/fileupload`;

  constructor(private http: HttpClient) {}

  uploadAssignmentFile(file: File): Observable<{ url: string; fileName: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string; fileName: string }>(`${this.apiUrl}/assignment`, formData);
  }

  uploadSubmissionFile(file: File): Observable<{ url: string; fileName: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string; fileName: string }>(`${this.apiUrl}/submission`, formData);
  }

  getFileUrl(relativeUrl: string): string {
    return `${environment.apiUrl.replace('/api', '')}${relativeUrl}`;
  }
}
