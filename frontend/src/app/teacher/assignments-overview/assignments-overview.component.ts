import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AssignmentService } from '../../services/assignment.service';
import { ClassDto } from '../../models/class.model';
import { AssignmentDto } from '../../models/assignment.model';

@Component({
  selector: 'app-assignments-overview',
  templateUrl: './assignments-overview.component.html',
  styleUrls: ['./assignments-overview.component.css']
})
export class AssignmentsOverviewComponent implements OnInit {
  classes: ClassDto[] = [];
  assignments: AssignmentDto[] = [];
  filteredAssignments: AssignmentDto[] = [];
  loading = true;
  selectedClass = '';
  selectedStatus = '';
  showClassSelector = false;

  get teacherId(): string { return this.authService.getUserId() || ''; }

  constructor(
    private authService: AuthService,
    private classService: ClassService,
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
        this.loadAllAssignments();
      },
      error: () => { this.loading = false; }
    });
  }

  loadAllAssignments(): void {
    const assignmentPromises = this.classes.map(cls => 
      this.assignmentService.getByClass(cls.id).toPromise().then(assignments => 
        assignments?.map(a => ({
          ...a,
          className: cls.className
        })) || []
      )
    );

    Promise.all(assignmentPromises).then(results => {
      this.assignments = results.flat().sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      this.filteredAssignments = this.assignments;
      this.loading = false;
    }).catch(() => {
      this.loading = false;
    });
  }

  filterAssignments(): void {
    this.filteredAssignments = this.assignments.filter(assignment => {
      const matchesClass = !this.selectedClass || assignment.classId === this.selectedClass;
      
      let matchesStatus = true;
      if (this.selectedStatus) {
        const now = new Date();
        const dueDate = new Date(assignment.dueDate);
        
        switch (this.selectedStatus) {
          case 'active':
            matchesStatus = dueDate >= now;
            break;
          case 'overdue':
            matchesStatus = dueDate < now;
            break;
          case 'due-soon':
            const diffDays = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
            matchesStatus = diffDays >= 0 && diffDays <= 3;
            break;
        }
      }
      
      return matchesClass && matchesStatus;
    });
  }

  onClassChange(): void {
    this.filterAssignments();
  }

  onStatusChange(): void {
    this.filterAssignments();
  }

  getStatusClass(assignment: AssignmentDto): string {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    const diffDays = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    
    if (diffDays < 0) return 'bg-danger';
    if (diffDays <= 3) return 'bg-warning text-dark';
    return 'bg-success';
  }

  getStatusText(assignment: AssignmentDto): string {
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    const diffDays = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due Today';
    if (diffDays <= 3) return 'Due Soon';
    return 'Active';
  }

  getActiveCount(): number {
    const now = new Date();
    return this.assignments.filter(a => new Date(a.dueDate) >= now).length;
  }

  getOverdueCount(): number {
    const now = new Date();
    return this.assignments.filter(a => new Date(a.dueDate) < now).length;
  }

  getDueSoonCount(): number {
    const now = new Date();
    return this.assignments.filter(a => {
      const diffDays = (new Date(a.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 3;
    }).length;
  }

  getTotalMarks(): number {
    return this.assignments.reduce((sum, a) => sum + a.maxMarks, 0);
  }
}