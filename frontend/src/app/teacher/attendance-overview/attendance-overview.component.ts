import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AttendanceService } from '../../services/attendance.service';
import { ClassDto } from '../../models/class.model';

interface AttendanceSummary {
  studentId: string;
  studentName: string;
  rollNumber: string;
  totalClasses: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

@Component({
  selector: 'app-attendance-overview',
  templateUrl: './attendance-overview.component.html',
  styleUrls: ['./attendance-overview.component.css']
})
export class AttendanceOverviewComponent implements OnInit {
  classes: ClassDto[] = [];
  selectedClassId: string = '';
  selectedClass: ClassDto | null = null;
  loading = true;
  loadingAttendance = false;
  downloading = false;
  success = '';
  error = '';
  
  selectedDate: string = '';
  attendanceSummary: AttendanceSummary[] = [];

  get teacherId(): string { return this.authService.getUserId() || ''; }

  constructor(
    private authService: AuthService,
    private classService: ClassService,
    private attendanceService: AttendanceService
  ) {
    // Set default date to today
    this.selectedDate = new Date().toISOString().split('T')[0];
  }

  ngOnInit(): void {
    this.loadClasses();
  }

  loadClasses(): void {
    this.loading = true;
    this.classService.getByTeacher(this.teacherId).subscribe({
      next: classes => {
        this.classes = classes;
        this.loading = false;
        // Auto-select first class if available
        if (classes.length > 0) {
          this.selectedClassId = classes[0].id;
          this.onClassChange();
        }
      },
      error: () => {
        this.loading = false;
        this.error = 'Failed to load classes';
      }
    });
  }

  onClassChange(): void {
    this.selectedClass = this.classes.find(c => c.id === this.selectedClassId) || null;
    this.error = '';
    this.success = '';
    if (this.selectedClassId) {
      this.loadAttendanceSummary();
    }
  }

  onDateChange(): void {
    if (this.selectedClassId && this.selectedDate) {
      this.loadAttendanceSummary();
    }
  }

  loadAttendanceSummary(): void {
    if (!this.selectedClassId || !this.selectedDate) return;

    this.loadingAttendance = true;
    this.error = '';

    // Get students with attendance for the selected date
    this.attendanceService.getStudentsWithAttendance(this.selectedClassId, this.selectedDate).subscribe({
      next: (students: any[]) => {
        if (students && students.length > 0) {
          this.attendanceSummary = students.map(student => {
            const status = student.status || null;
            return {
              studentId: student.studentId,
              studentName: student.studentName,
              rollNumber: student.rollNumber,
              totalClasses: 1,
              present: status === 'Present' ? 1 : 0,
              absent: status === 'Absent' ? 1 : 0,
              late: status === 'Late' ? 1 : 0,
              percentage: status === 'Present' ? 100 : 0
            };
          });
        } else {
          this.attendanceSummary = [];
        }
        this.loadingAttendance = false;
      },
      error: () => {
        this.loadingAttendance = false;
        this.error = 'Failed to load attendance data';
      }
    });
  }

  getAttendanceData(students: any[]): void {
    // Not needed anymore - using direct API call
  }

  downloadExcel(): void {
    if (!this.selectedClassId || !this.selectedClass) {
      this.error = 'Please select a class first';
      return;
    }

    this.downloading = true;
    this.error = '';
    this.success = '';

    // Use last 30 days for download
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);

    this.attendanceService.exportClassAttendanceExcel(
      this.selectedClassId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_${this.selectedClass!.className}_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.downloading = false;
        this.success = 'Excel report downloaded successfully!';
        setTimeout(() => this.success = '', 3000);
      },
      error: (err) => {
        this.downloading = false;
        this.error = 'Failed to download Excel report';
        console.error('Download error:', err);
      }
    });
  }

  downloadCSV(): void {
    if (!this.selectedClassId || !this.selectedClass) {
      this.error = 'Please select a class first';
      return;
    }

    this.downloading = true;
    this.error = '';
    this.success = '';

    // Use last 30 days for download
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);

    this.attendanceService.exportClassAttendanceCSV(
      this.selectedClassId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_${this.selectedClass!.className}_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.downloading = false;
        this.success = 'CSV report downloaded successfully!';
        setTimeout(() => this.success = '', 3000);
      },
      error: (err) => {
        this.downloading = false;
        this.error = 'Failed to download CSV report';
        console.error('Download error:', err);
      }
    });
  }

  getTotalPresent(): number {
    return this.attendanceSummary.reduce((sum, record) => sum + record.present, 0);
  }

  getTotalAbsent(): number {
    return this.attendanceSummary.reduce((sum, record) => sum + record.absent, 0);
  }

  getTotalLate(): number {
    return this.attendanceSummary.reduce((sum, record) => sum + record.late, 0);
  }
}
