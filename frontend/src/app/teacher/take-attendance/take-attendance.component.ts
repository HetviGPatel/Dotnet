import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ClassService } from '../../services/class.service';
import { AttendanceService } from '../../services/attendance.service';
import { ClassDto } from '../../models/class.model';
import { AttendanceStatus, StudentWithAttendanceDto, AttendanceMarkDto } from '../../models/attendance.model';

@Component({
  selector: 'app-take-attendance',
  templateUrl: './take-attendance.component.html',
  styleUrls: ['./take-attendance.component.css']
})
export class TakeAttendanceComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  loading = true;
  saving = false;
  success = '';
  error = '';

  selectedDate: string = new Date().toISOString().split('T')[0];
  studentsWithAttendance: StudentWithAttendanceDto[] = [];
  statuses: AttendanceStatus[] = ['Present', 'Absent', 'Late'];

  constructor(
    private route: ActivatedRoute,
    private classService: ClassService,
    private attendanceService: AttendanceService
  ) {}

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.loadClass();
  }

  loadClass(): void {
    this.classService.getById(this.classId).subscribe({
      next: cls => {
        this.cls = cls;
        this.loading = false;
        this.loadStudentsWithAttendance();
      },
      error: () => { 
        this.loading = false; 
        this.error = 'Failed to load class details';
      }
    });
  }

  loadStudentsWithAttendance(): void {
    this.loading = true;
    this.attendanceService.getStudentsWithAttendance(this.classId, this.selectedDate).subscribe({
      next: students => {
        this.studentsWithAttendance = students.map(s => ({
          ...s,
          status: s.status // Keep null if no attendance marked
        }));
        this.loading = false;
        console.log('✅ Loaded students with attendance:', this.studentsWithAttendance);
      },
      error: (err) => {
        console.error('❌ Failed to load students with attendance:', err);
        this.loading = false;
        this.error = 'Failed to load students. Please try again.';
      }
    });
  }

  onDateChange(): void {
    this.loadStudentsWithAttendance();
  }

  markAll(status: AttendanceStatus): void {
    this.studentsWithAttendance.forEach(student => {
      student.status = status;
      student.remarks = status === 'Late' ? 'Late arrival' : '';
    });
  }

  saveAttendance(): void {
    if (this.studentsWithAttendance.length === 0) {
      this.error = 'No students found in this class.';
      return;
    }

    // Filter only students with a status selected
    const studentsToSave = this.studentsWithAttendance.filter(s => s.status);
    
    if (studentsToSave.length === 0) {
      this.error = 'Please mark attendance for at least one student.';
      return;
    }

    this.saving = true;
    this.error = '';
    this.success = '';

    const attendanceData: AttendanceMarkDto[] = studentsToSave.map(student => ({
      classId: this.classId,
      studentId: student.studentId,
      date: this.selectedDate,
      status: student.status!,
      remarks: student.remarks || ''
    }));

    console.log('🚀 Sending bulk attendance payload:', attendanceData);

    this.attendanceService.markBulkAttendance(attendanceData).subscribe({
      next: (result) => {
        console.log('✅ Bulk attendance saved:', result);
        this.saving = false;
        this.success = `Attendance saved successfully for ${attendanceData.length} students!`;
        setTimeout(() => this.success = '', 5000);
        this.loadStudentsWithAttendance(); // Refresh to show updated data
      },
      error: (err) => {
        console.error('❌ Bulk attendance save failed:', err);
        this.saving = false;
        this.error = err.message || 'Failed to save attendance. Please try again.';
      }
    });
  }

  countStatus(status: AttendanceStatus | 'Not Marked'): number {
    if (status === 'Not Marked') {
      return this.studentsWithAttendance.filter(s => !s.status).length;
    }
    return this.studentsWithAttendance.filter(s => s.status === status).length;
  }

  getStatusColor(status: AttendanceStatus | 'Not Marked'): string {
    const map: Record<AttendanceStatus | 'Not Marked', string> = {
      'Present': 'success',
      'Absent': 'danger',
      'Late': 'warning',
      'Not Marked': 'secondary'
    };
    return map[status] || 'secondary';
  }

  // Helper: Check if all students have same status
  isAllSameStatus(): boolean {
    if (this.studentsWithAttendance.length === 0) return false;
    const firstStatus = this.studentsWithAttendance[0].status;
    return this.studentsWithAttendance.every(s => s.status === firstStatus);
  }

  // Get total student count
  get totalStudents(): number {
    return this.studentsWithAttendance.length;
  }

  downloadExcel(): void {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const endDate = new Date();

    this.attendanceService.exportClassAttendanceExcel(
      this.classId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_${this.cls?.className}_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.success = 'Attendance report downloaded successfully!';
        setTimeout(() => this.success = '', 3000);
      },
      error: (err) => {
        this.error = 'Failed to download attendance report';
        console.error('Download error:', err);
      }
    });
  }

  downloadCSV(): void {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const endDate = new Date();

    this.attendanceService.exportClassAttendanceCSV(
      this.classId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_${this.cls?.className}_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.success = 'Attendance report downloaded successfully!';
        setTimeout(() => this.success = '', 3000);
      },
      error: (err) => {
        this.error = 'Failed to download attendance report';
        console.error('Download error:', err);
      }
    });
  }
}
