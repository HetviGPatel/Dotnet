import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AttendanceService } from '../../services/attendance.service';
import { ClassService } from '../../services/class.service';
import { AttendanceDto, AttendanceSummaryDto } from '../../models/attendance.model';
import { ClassDto } from '../../models/class.model';

@Component({
  selector: 'app-view-attendance',
  templateUrl: './view-attendance.component.html',
  styleUrls: ['./view-attendance.component.css']
})
export class ViewAttendanceComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  attendanceHistory: AttendanceDto[] = [];
  summary: AttendanceSummaryDto | null = null;
  loading = true;
  error = '';

  get userId(): string { return this.authService.getUserId() || ''; }

  get attendancePercentage(): number {
    if (!this.summary || !this.summary.totalDays) return 0;
    const effective = this.summary.presentCount + this.summary.lateCount;
    return Math.round((effective / this.summary.totalDays) * 100);
  }

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private attendanceService: AttendanceService,
    private classService: ClassService
  ) {}

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.loadClassDetails();
    this.loadAttendance();
  }

  loadClassDetails(): void {
    this.classService.getById(this.classId).subscribe({
      next: cls => this.cls = cls,
      error: (err) => {
        console.error('Failed to load class details:', err);
        this.error = 'Failed to load class details';
      }
    });
  }

  loadAttendance(): void {
    this.loading = true;
    this.error = '';

    // Get student ID from the Student entity, not User ID
    // We need to find the student record for this user in this class
    this.attendanceService.getByStudent(this.userId).subscribe({
      next: all => {
        this.attendanceHistory = all
          .filter(a => a.classId === this.classId)
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        this.loading = false;
        console.log('✅ Loaded attendance history:', this.attendanceHistory);
      },
      error: (err) => {
        console.error('❌ Failed to load attendance:', err);
        this.loading = false;
        this.error = 'Failed to load attendance data';
      }
    });

    this.attendanceService.getStudentSummary(this.userId, this.classId).subscribe({
      next: s => {
        this.summary = s;
        console.log('✅ Loaded attendance summary:', s);
      },
      error: (err) => {
        console.error('❌ Failed to load attendance summary:', err);
        // Don't set error here as it's not critical
      }
    });
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      'Present': 'success',
      'Absent': 'danger',
      'Late': 'warning'
    };
    return map[status] || 'secondary';
  }

  getStatusIcon(status: string): string {
    const map: Record<string, string> = {
      'Present': 'bi-check-circle-fill',
      'Absent': 'bi-x-circle-fill',
      'Late': 'bi-clock-fill'
    };
    return map[status] || 'bi-question-circle';
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      'Present': 'text-success',
      'Absent': 'text-danger',
      'Late': 'text-warning'
    };
    return map[status] || 'text-secondary';
  }

  getProgressColor(): string {
    const pct = this.attendancePercentage;
    if (pct >= 75) return '#2dc653';
    if (pct >= 60) return '#f8961e';
    return '#f72585';
  }
}