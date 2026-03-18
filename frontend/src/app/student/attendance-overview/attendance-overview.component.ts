import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AttendanceService } from '../../services/attendance.service';
import { ClassDto } from '../../models/class.model';
import { AttendanceDto } from '../../models/attendance.model';

@Component({
  selector: 'app-attendance-overview',
  templateUrl: './attendance-overview.component.html',
  styleUrls: ['./attendance-overview.component.css']
})
export class AttendanceOverviewComponent implements OnInit {
  classes: ClassDto[] = [];
  attendance: AttendanceDto[] = [];
  filteredAttendance: AttendanceDto[] = [];
  loading = true;
  selectedClass = '';
  selectedStatus = '';

  get userId(): string { return this.authService.getUserId() || ''; }

  get attendancePercentage(): number {
    if (!this.attendance.length) return 0;
    const present = this.attendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    return Math.round((present / this.attendance.length) * 100);
  }

  constructor(
    private authService: AuthService,
    private classService: ClassService,
    private attendanceService: AttendanceService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    // Load classes
    this.classService.getByStudentUser(this.userId).subscribe({
      next: classes => {
        this.classes = classes;
      },
      error: () => {}
    });

    // Load attendance
    this.attendanceService.getByStudent(this.userId).subscribe({
      next: attendance => {
        this.attendance = attendance.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        this.filteredAttendance = this.attendance;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  filterAttendance(): void {
    this.filteredAttendance = this.attendance.filter(att => {
      const matchesClass = !this.selectedClass || att.classId === this.selectedClass;
      const matchesStatus = !this.selectedStatus || att.status === this.selectedStatus;
      
      return matchesClass && matchesStatus;
    });
  }

  onClassChange(): void {
    this.filterAttendance();
  }

  onStatusChange(): void {
    this.filterAttendance();
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'present': return 'bg-success';
      case 'late': return 'bg-warning text-dark';
      case 'absent': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusCount(status: string): number {
    return this.attendance.filter(a => a.status === status).length;
  }

  getAttendanceBadgeColor(): string {
    const pct = this.attendancePercentage;
    if (pct >= 75) return 'success';
    if (pct >= 60) return 'warning';
    return 'danger';
  }

  getRecentCount(): number {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return this.attendance.filter(a => new Date(a.date) >= weekAgo).length;
  }
}