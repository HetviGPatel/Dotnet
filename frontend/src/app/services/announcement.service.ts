import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { AnnouncementDto, AnnouncementCreateDto } from '../models/announcement.model';

@Injectable({ providedIn: 'root' })
export class AnnouncementService {
  private apiUrl = `${environment.apiUrl}/announcements`;

  constructor(private http: HttpClient) {}

  create(dto: AnnouncementCreateDto): Observable<AnnouncementDto> {
    return this.http.post<AnnouncementDto>(this.apiUrl, dto);
  }

  getById(id: string): Observable<AnnouncementDto> {
    return this.http.get<AnnouncementDto>(`${this.apiUrl}/${id}`);
  }

  getByClass(classId: string): Observable<AnnouncementDto[]> {
    return this.http.get<AnnouncementDto[]>(`${this.apiUrl}/class/${classId}`);
  }

  getRecent(): Observable<AnnouncementDto[]> {
    return this.http.get<AnnouncementDto[]>(`${this.apiUrl}/recent`);
  }

  update(id: string, dto: AnnouncementCreateDto): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
