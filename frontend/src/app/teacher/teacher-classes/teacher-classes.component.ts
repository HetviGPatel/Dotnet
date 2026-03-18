import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AttendanceService } from '../../services/attendance.service';
import { ClassDto, ClassCreateDto, ClassUpdateDto } from '../../models/class.model';

@Component({
  selector: 'app-teacher-classes',
  templateUrl: './teacher-classes.component.html',
  styleUrls: ['./teacher-classes.component.css']
})
export class TeacherClassesComponent implements OnInit {
  classes: ClassDto[] = [];
  loading = true;
  saving = false;
  error = '';
  success = '';

  createForm: FormGroup;
  editForm: FormGroup;
  editingClass: ClassDto | null = null;

  // Days of week for checkboxes
  daysOfWeek = [
    { name: 'Monday', value: 'Monday', checked: false },
    { name: 'Tuesday', value: 'Tuesday', checked: false },
    { name: 'Wednesday', value: 'Wednesday', checked: false },
    { name: 'Thursday', value: 'Thursday', checked: false },
    { name: 'Friday', value: 'Friday', checked: false },
    { name: 'Saturday', value: 'Saturday', checked: false },
    { name: 'Sunday', value: 'Sunday', checked: false }
  ]; 

  get teacherId(): string { return this.authService.getUserId() || ''; }

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private classService: ClassService,
    private attendanceService: AttendanceService
  ) {
    this.createForm = this.fb.group({
      className: ['', [Validators.required]],
      section: [''],
      subject: [''],
      startTime: [''],
      endTime: [''],
      room: [''],
      classDate: ['']
    });

    this.editForm = this.fb.group({
      className: ['', [Validators.required]],
      section: [''],
      subject: [''],
      startTime: [''],
      endTime: [''],
      room: [''],
      classDate: ['']
    });
  }

  ngOnInit(): void {
    this.loadClasses();
  }

  loadClasses(): void {
    this.loading = true;
    this.classService.getByTeacher(this.teacherId).subscribe({
      next: classes => { 
        console.log('📚 Loaded classes:', classes);
        this.classes = classes; 
        this.loading = false; 
      },
      error: () => { this.loading = false; }
    });
  }

  getSelectedDays(): string {
    return this.daysOfWeek
      .filter(day => day.checked)
      .map(day => day.value)
      .join(',');
  }

  onCreate(): void {
    if (this.createForm.invalid) return;
    
    // Frontend validation
    const formValue = this.createForm.value;
    
    // Validate: Class date cannot be in the past
    if (formValue.classDate) {
      const selectedDate = new Date(formValue.classDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      selectedDate.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        this.error = 'Class date cannot be in the past. Please select today or a future date.';
        setTimeout(() => this.error = '', 5000);
        return;
      } 
    }
    
    // Validate: If one time is provided, both must be provided
    if ((formValue.startTime && !formValue.endTime) || (!formValue.startTime && formValue.endTime)) {
      this.error = 'Both start time and end time must be provided';
      setTimeout(() => this.error = '', 5000);
      return;
    }
    
    // Validate start time < end time
    if (formValue.startTime && formValue.endTime && formValue.startTime >= formValue.endTime) {
      this.error = 'Start time must be before end time';
      setTimeout(() => this.error = '', 5000);
      return;
    }
    
    this.saving = true;
    this.error = '';

    const selectedDays = this.getSelectedDays();

    const dto: ClassCreateDto = {
      className: formValue.className,
      teacherId: this.teacherId,
      section: formValue.section || undefined,
      subject: formValue.subject || undefined,
      startDate: formValue.classDate || undefined,
      endDate: formValue.classDate || undefined,
      startTime: formValue.startTime || undefined,
      endTime: formValue.endTime || undefined,
      daysOfWeek: selectedDays || undefined,
      room: formValue.room || undefined
    };

    this.classService.create(dto).subscribe({
      next: created => {
        this.classes.unshift(created);
        this.createForm.reset();
        // Reset checkboxes
        this.daysOfWeek.forEach(day => day.checked = false);
        this.saving = false;
        this.success = 'Class created successfully!';
        setTimeout(() => this.success = '', 3000);
      },
      error: err => {
        this.saving = false;
        this.error = err.error?.message || 'Failed to create class.';
        console.error('Class creation error:', err);
        setTimeout(() => this.error = '', 5000);
      }
    });
  }

  openEdit(cls: ClassDto): void {
    this.editingClass = cls;
    
    // Set checkboxes based on saved days
    if (cls.daysOfWeek) {
      const savedDays = cls.daysOfWeek.split(',');
      this.daysOfWeek.forEach(day => {
        day.checked = savedDays.includes(day.value);
      });
    } else {
      this.daysOfWeek.forEach(day => day.checked = false);
    }
    
    this.editForm.patchValue({
      className: cls.className,
      section: cls.section,
      subject: cls.subject,
      startTime: cls.startTime,
      endTime: cls.endTime,
      room: cls.room,
      classDate: cls.startDate ? cls.startDate.split('T')[0] : ''
    });
  }

  onUpdate(): void {
    if (!this.editingClass || this.editForm.invalid) return;
    
    // Frontend validation
    const formValue = this.editForm.value;
    
    // Validate: If one time is provided, both must be provided
    if ((formValue.startTime && !formValue.endTime) || (!formValue.startTime && formValue.endTime)) {
      this.error = 'Both start time and end time must be provided';
      setTimeout(() => this.error = '', 5000);
      return;
    }
    
    // Validate start time < end time
    if (formValue.startTime && formValue.endTime && formValue.startTime >= formValue.endTime) {
      this.error = 'Start time must be before end time';
      setTimeout(() => this.error = '', 5000);
      return;
    }
    
    this.saving = true;
    this.error = '';

    const selectedDays = this.getSelectedDays();

    const dto: ClassUpdateDto = {
      className: formValue.className,
      section: formValue.section || undefined,
      subject: formValue.subject || undefined,
      startDate: formValue.classDate || undefined,
      endDate: formValue.classDate || undefined,
      startTime: formValue.startTime || undefined,
      endTime: formValue.endTime || undefined,
      daysOfWeek: selectedDays || undefined,
      room: formValue.room || undefined
    };

    this.classService.update(this.editingClass.id, dto).subscribe({
      next: () => {
        const idx = this.classes.findIndex(c => c.id === this.editingClass!.id);
        if (idx !== -1) {
          this.classes[idx] = { ...this.classes[idx], ...dto };
        }
        this.editingClass = null;
        this.daysOfWeek.forEach(day => day.checked = false);
        this.saving = false;
        this.success = 'Class updated!';
        setTimeout(() => this.success = '', 3000);
        // Reload to get fresh data from backend
        this.loadClasses();
      },
      error: err => { 
        this.saving = false; 
        this.error = err.error?.message || 'Update failed.';
        console.error('Class update error:', err);
        setTimeout(() => this.error = '', 5000);
      }
    });
  }

  deleteClass(id: string): void {
    if (!confirm('Delete this class? This cannot be undone.')) return;
    this.classService.delete(id).subscribe({
      next: () => {
        this.classes = this.classes.filter(c => c.id !== id);
        this.success = 'Class deleted.';
        setTimeout(() => this.success = '', 3000);
      },
      error: () => { this.error = 'Could not delete class.'; }
    });
  }

  cancelEdit(): void {
    this.editingClass = null;
    this.editForm.reset();
    this.daysOfWeek.forEach(day => day.checked = false);
  }

  downloadAttendanceExcel(classId: string, className: string): void {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const endDate = new Date();

    this.attendanceService.exportClassAttendanceExcel(
      classId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_${className}_${new Date().toISOString().split('T')[0]}.xlsx`;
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
        setTimeout(() => this.error = '', 3000);
      }
    });
  }

  downloadAttendanceCSV(classId: string, className: string): void {
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 1);
    const endDate = new Date();

    this.attendanceService.exportClassAttendanceCSV(
      classId,
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    ).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Attendance_${className}_${new Date().toISOString().split('T')[0]}.csv`;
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
        setTimeout(() => this.error = '', 3000);
      }
    });
  }
}
