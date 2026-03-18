import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AttendanceService } from '../../services/attendance.service';
import { AssignmentService } from '../../services/assignment.service';
import { AnnouncementService } from '../../services/announcement.service';
import { ClassDto } from '../../models/class.model';
import { AnnouncementDto } from '../../models/announcement.model';
import { AssignmentDto, SubmissionDto } from '../../models/assignment.model';
import { AttendanceDto } from '../../models/attendance.model';

@Component({
  selector: 'app-student-dashboard',
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css']
})
export class StudentDashboardComponent implements OnInit {
  classes: ClassDto[] = [];
  announcements: AnnouncementDto[] = [];
  assignments: AssignmentDto[] = [];
  submissions: SubmissionDto[] = [];
  attendance: AttendanceDto[] = [];
  loading = true;

  get userId(): string { return this.authService.getUserId() || ''; }
  get fullName(): string { return this.authService.getFullName() || 'Student'; }

  get attendancePercentage(): number {
    if (!this.attendance.length) return 0;
    const present = this.attendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    return Math.round((present / this.attendance.length) * 100);
  }

  get pendingAssignments(): AssignmentDto[] {
    // Filter assignments that are not yet due AND not yet submitted
    const submittedAssignmentIds = new Set(this.submissions.map(s => s.assignmentId));
    return this.assignments.filter(a => 
      new Date(a.dueDate) >= new Date() && !submittedAssignmentIds.has(a.id)
    );
  }

  get recentAbsences(): AttendanceDto[] {
    // Get absences from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    return this.attendance
      .filter(a => a.status === 'Absent' && new Date(a.date) >= sevenDaysAgo)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }

  get recentlyGradedAssignments(): any[] {
    // This would need to be loaded from submissions with grades
    // For now, return empty array - will be populated when we load submissions
    return [];
  }

  constructor(
    private authService: AuthService,
    private classService: ClassService,
    private attendanceService: AttendanceService,
    private assignmentService: AssignmentService,
    private announcementService: AnnouncementService
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;

    this.classService.getByStudentUser(this.userId).subscribe({
      next: classes => {
        this.classes = classes;
        this.loading = false;
        // Load assignments from all enrolled classes
        classes.forEach(c => {
          this.assignmentService.getByClass(c.id).subscribe({
            next: asgns => { this.assignments = [...this.assignments, ...asgns]; }
          });
        });
      },
      error: () => { this.loading = false; }
    });

    // Load student submissions to check which assignments are already submitted
    this.assignmentService.getStudentSubmissions(this.userId).subscribe({
      next: subs => { 
        this.submissions = subs;
        console.log('📝 Dashboard loaded submissions:', subs);
      },
      error: () => {}
    });

    this.attendanceService.getByStudent(this.userId).subscribe({
      next: att => { this.attendance = att; },
      error: () => {}
    });

    this.announcementService.getRecent().subscribe({
      next: list => { this.announcements = list.slice(0, 5); },
      error: () => {}
    });
  }

  getImportanceClass(imp: string): string {
    return `badge-${imp.toLowerCase()}`;
  }

  countAttendance(status: string): number {
    return this.attendance.filter(a => a.status === status).length;
  }

  getAttendanceBadgeColor(): string {
    const pct = this.attendancePercentage;
    if (pct >= 75) return 'success';
    if (pct >= 60) return 'warning';
    return 'danger';
  }

  getDaysUntilDue(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return '1 day';
    return `${diffDays} days`;
  }

  getDueDateClass(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'text-danger';
    if (diffDays <= 1) return 'text-warning';
    if (diffDays <= 3) return 'text-info';
    return 'text-muted';
  }

  getDueDateIcon(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'bi-exclamation-triangle-fill';
    if (diffDays <= 1) return 'bi-alarm-fill';
    if (diffDays <= 3) return 'bi-clock-fill';
    return 'bi-calendar-event';
  }

  getDueDateText(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue!';
    if (diffDays === 0) return 'Due today!';
    if (diffDays === 1) return 'Due tomorrow';
    if (diffDays <= 3) return 'Due soon';
    return 'Upcoming';
  }

  getDueDateBadgeClass(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'bg-danger';
    if (diffDays <= 1) return 'bg-warning text-dark';
    if (diffDays <= 3) return 'bg-info';
    return 'bg-secondary';
  }

  getAttendanceRoute(): string[] {
    return ['/student/attendance-overview'];
  }

  getAssignmentsRoute(): string[] {
    return ['/student/assignments-overview'];
  }

  getAnnouncementsRoute(): string[] {
    return ['/student/announcements-overview'];
  }
}
