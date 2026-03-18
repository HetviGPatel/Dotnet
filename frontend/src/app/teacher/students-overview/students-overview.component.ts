import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { ClassDto } from '../../models/class.model';

interface StudentOverview {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  rollNumber: string;
  enrollmentNo: string;
  department?: string;
  className: string;
  classId: string;
}

@Component({
  selector: 'app-students-overview',
  templateUrl: './students-overview.component.html',
  styleUrls: ['./students-overview.component.css']
})
export class StudentsOverviewComponent implements OnInit {
  classes: ClassDto[] = [];
  allStudents: StudentOverview[] = [];
  filteredStudents: StudentOverview[] = [];
  loading = true;
  searchTerm = '';
  selectedClass = '';

  get teacherId(): string { return this.authService.getUserId() || ''; }

  constructor(
    private authService: AuthService,
    private classService: ClassService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.classService.getByTeacher(this.teacherId).subscribe({
      next: classes => {
        this.classes = classes;
        this.loadAllStudents();
      },
      error: () => { this.loading = false; }
    });
  }

  loadAllStudents(): void {
    const studentPromises = this.classes.map(cls => 
      this.classService.getClassStudents(cls.id).toPromise().then(students => 
        students?.map((s: any) => ({
          ...s,
          className: cls.className,
          classId: cls.id
        })) || []
      )
    );

    Promise.all(studentPromises).then(results => {
      this.allStudents = results.flat();
      this.filteredStudents = this.allStudents;
      this.loading = false;
    }).catch(() => {
      this.loading = false;
    });
  }

  filterStudents(): void {
    this.filteredStudents = this.allStudents.filter(student => {
      const matchesSearch = !this.searchTerm || 
        student.fullName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        student.rollNumber.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesClass = !this.selectedClass || student.classId === this.selectedClass;
      
      return matchesSearch && matchesClass;
    });
  }

  onSearchChange(): void {
    this.filterStudents();
  }

  onClassChange(): void {
    this.filterStudents();
  }

  getAverageStudentsPerClass(): number {
    if (this.classes.length === 0) return 0;
    return Math.round(this.allStudents.length / this.classes.length);
  }

  getDepartmentCount(): number {
    const departments = new Set(this.allStudents.map(s => s.department).filter(d => d));
    return departments.size;
  }
}