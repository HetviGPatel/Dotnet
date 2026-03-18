import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { AssignmentService } from '../../services/assignment.service';
import { ClassDto } from '../../models/class.model';
import { AssignmentDto, SubmissionDto } from '../../models/assignment.model';

@Component({
  selector: 'app-assignments-overview',
  templateUrl: './assignments-overview.component.html',
  styleUrls: ['./assignments-overview.component.css']
})
export class AssignmentsOverviewComponent implements OnInit {
  classes: ClassDto[] = [];
  assignments: AssignmentDto[] = [];
  submissions: SubmissionDto[] = [];
  filteredAssignments: AssignmentDto[] = [];
  loading = true;
  selectedClass = '';
  selectedStatus = '';

  get userId(): string { return this.authService.getUserId() || ''; }

  get pendingAssignments(): AssignmentDto[] {
    const submittedIds = new Set(this.submissions.map(s => s.assignmentId));
    return this.assignments.filter(a => 
      new Date(a.dueDate) >= new Date() && !submittedIds.has(a.id)
    );
  }

  get completedAssignments(): AssignmentDto[] {
    const submittedIds = new Set(this.submissions.map(s => s.assignmentId));
    return this.assignments.filter(a => submittedIds.has(a.id));
  }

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
    this.classService.getByStudentUser(this.userId).subscribe({
      next: classes => {
        this.classes = classes;
        this.loadAllAssignments();
        this.loadSubmissions();
      },
      error: () => { this.loading = false; }
    });
  }

  loadSubmissions(): void {
    this.assignmentService.getStudentSubmissions(this.userId).subscribe({
      next: subs => {
        this.submissions = subs;
        console.log('📝 Assignments Overview loaded submissions:', subs);
        // Re-filter after submissions are loaded
        this.filterAssignments();
      },
      error: () => {}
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
        new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      );
      this.filteredAssignments = this.assignments;
      this.loading = false;
    }).catch(() => {
      this.loading = false;
    });
  }

  filterAssignments(): void {
    const submittedIds = new Set(this.submissions.map(s => s.assignmentId));
    
    this.filteredAssignments = this.assignments.filter(assignment => {
      const matchesClass = !this.selectedClass || assignment.classId === this.selectedClass;
      
      let matchesStatus = true;
      if (this.selectedStatus) {
        const now = new Date();
        const dueDate = new Date(assignment.dueDate);
        const isSubmitted = submittedIds.has(assignment.id);
        
        switch (this.selectedStatus) {
          case 'pending':
            matchesStatus = dueDate >= now && !isSubmitted;
            break;
          case 'submitted':
            matchesStatus = isSubmitted;
            break;
          case 'overdue':
            matchesStatus = dueDate < now && !isSubmitted;
            break;
          case 'due-soon':
            const diffDays = (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
            matchesStatus = diffDays >= 0 && diffDays <= 3 && !isSubmitted;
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

  filterByStatus(status: string): void {
    this.selectedStatus = status;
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
    return 'Pending';
  }

  getPendingCount(): number {
    const now = new Date();
    const submittedIds = new Set(this.submissions.map(s => s.assignmentId));
    return this.assignments.filter(a => 
      new Date(a.dueDate) >= now && !submittedIds.has(a.id)
    ).length;
  }

  getOverdueCount(): number {
    const now = new Date();
    const submittedIds = new Set(this.submissions.map(s => s.assignmentId));
    return this.assignments.filter(a => 
      new Date(a.dueDate) < now && !submittedIds.has(a.id)
    ).length;
  }

  getDueSoonCount(): number {
    const now = new Date();
    const submittedIds = new Set(this.submissions.map(s => s.assignmentId));
    return this.assignments.filter(a => {
      const diffDays = (new Date(a.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 3 && !submittedIds.has(a.id);
    }).length;
  }

  getSubmittedCount(): number {
    return this.submissions.length;
  }

  getTotalMarks(): number {
    return this.assignments.reduce((sum, a) => sum + a.maxMarks, 0);
  }
}