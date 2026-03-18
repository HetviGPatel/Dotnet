import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AnnouncementService } from '../../services/announcement.service';
import { AssignmentService } from '../../services/assignment.service';
import { ClassDto } from '../../models/class.model';
import { AnnouncementDto } from '../../models/announcement.model';
import { AssignmentDto } from '../../models/assignment.model';

@Component({
  selector: 'app-teacher-dashboard',
  templateUrl: './teacher-dashboard.component.html',
  styleUrls: ['./teacher-dashboard.component.css']
})
export class TeacherDashboardComponent implements OnInit {
  classes: ClassDto[] = [];
  recentAnnouncements: AnnouncementDto[] = [];
  assignments: AssignmentDto[] = [];
  loading = true;
  today = new Date();

  get teacherId(): string { return this.authService.getUserId() || ''; }
  get fullName(): string { return this.authService.getFullName() || 'Teacher'; }

  get totalStudents(): number {
    return this.classes.reduce((sum, c) => sum + (c.studentCount || 0), 0);
  }

  get totalAssignments(): number {
    return this.assignments.length;
  }

  constructor(
    private authService: AuthService,
    private classService: ClassService,
    private announcementService: AnnouncementService,
    private assignmentService: AssignmentService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.classService.getByTeacher(this.teacherId).subscribe({
      next: classes => {
        this.classes = classes;
        this.loading = false;
        
        // Load assignments for all classes
        classes.forEach(cls => {
          this.assignmentService.getByClass(cls.id).subscribe({
            next: assignments => {
              this.assignments = [...this.assignments, ...assignments];
            }
          });
        });
      },
      error: () => { this.loading = false; }
    });

    this.announcementService.getRecent().subscribe({
      next: list => { this.recentAnnouncements = list.slice(0, 5); },
      error: () => {}
    });
  }

  getImportanceClass(imp: string): string {
    return `badge-${imp.toLowerCase()}`;
  }
}
