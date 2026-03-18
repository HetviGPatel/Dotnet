import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AnnouncementService } from '../../services/announcement.service';
import { ClassDto } from '../../models/class.model';
import { AnnouncementDto } from '../../models/announcement.model';

@Component({
  selector: 'app-announcements-overview',
  templateUrl: './announcements-overview.component.html',
  styleUrls: ['./announcements-overview.component.css']
})
export class AnnouncementsOverviewComponent implements OnInit {
  classes: ClassDto[] = [];
  announcements: AnnouncementDto[] = [];
  filteredAnnouncements: AnnouncementDto[] = [];
  loading = true;
  selectedClass = '';
  selectedImportance = '';

  get teacherId(): string { return this.authService.getUserId() || ''; }

  constructor(
    private authService: AuthService,
    private classService: ClassService,
    private announcementService: AnnouncementService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.classService.getByTeacher(this.teacherId).subscribe({
      next: classes => {
        this.classes = classes;
        this.loadAllAnnouncements();
      },
      error: () => { this.loading = false; }
    });
  }

  loadAllAnnouncements(): void {
    const announcementPromises = this.classes.map(cls => 
      this.announcementService.getByClass(cls.id).toPromise().then(announcements => 
        announcements?.map(a => ({
          ...a,
          className: cls.className
        })) || []
      )
    );

    Promise.all(announcementPromises).then(results => {
      this.announcements = results.flat().sort((a, b) => 
        new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()
      );
      this.filteredAnnouncements = this.announcements;
      this.loading = false;
    }).catch(() => {
      this.loading = false;
    });
  }

  filterAnnouncements(): void {
    this.filteredAnnouncements = this.announcements.filter(announcement => {
      const matchesClass = !this.selectedClass || announcement.classId === this.selectedClass;
      const matchesImportance = !this.selectedImportance || announcement.importance === this.selectedImportance;
      
      return matchesClass && matchesImportance;
    });
  }

  onClassChange(): void {
    this.filterAnnouncements();
  }

  onImportanceChange(): void {
    this.filterAnnouncements();
  }

  getImportanceClass(importance: string): string {
    switch (importance.toLowerCase()) {
      case 'high': return 'bg-danger';
      case 'medium': return 'bg-warning text-dark';
      case 'low': return 'bg-info';
      default: return 'bg-secondary';
    }
  }

  getImportanceCount(importance: string): number {
    return this.announcements.filter(a => a.importance.toLowerCase() === importance.toLowerCase()).length;
  }

  getRecentCount(): number {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return this.announcements.filter(a => new Date(a.postedAt) >= weekAgo).length;
  }
}