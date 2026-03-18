import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AssignmentService } from '../../services/assignment.service';
import { FileUploadService } from '../../services/file-upload.service';
import { SubmissionDto, AssignmentDto, GradeDto } from '../../models/assignment.model';

@Component({
  selector: 'app-view-submissions',
  templateUrl: './view-submissions.component.html',
  styleUrls: ['./view-submissions.component.css']
})
export class ViewSubmissionsComponent implements OnInit {
  assignmentId = '';
  assignment: AssignmentDto | null = null;
  submissions: SubmissionDto[] = [];
  loading = true;
  grading: Record<string, { marks: number; feedback: string; saving: boolean }> = {};
  success = '';
  error = '';

  constructor(
    private route: ActivatedRoute,
    private assignmentService: AssignmentService,
    private fileUploadService: FileUploadService
  ) {}

  ngOnInit(): void {
    this.assignmentId = this.route.snapshot.paramMap.get('assignmentId') || '';
    this.loadData();
  }

  loadData(): void {
    console.log('🔍 Loading data for assignment:', this.assignmentId);
    
    this.assignmentService.getById(this.assignmentId).subscribe({
      next: a => { 
        console.log('✅ Assignment loaded:', a);
        this.assignment = a; 
      },
      error: (err) => {
        console.error('❌ Failed to load assignment:', err);
      }
    });

    this.assignmentService.getSubmissions(this.assignmentId).subscribe({
      next: subs => {
        console.log('✅ Submissions loaded:', subs);
        console.log('📊 Number of submissions:', subs.length);
        this.submissions = subs;
        this.loading = false;
        // Pre-populate grading state
        subs.forEach(s => {
          this.grading[s.id] = {
            marks: s.marksObtained ?? 0,
            feedback: s.feedback ?? '',
            saving: false
          };
        });
      },
      error: (err) => { 
        console.error('❌ Failed to load submissions:', err);
        this.loading = false; 
      }
    });
  }

  grade(submission: SubmissionDto): void {
    const state = this.grading[submission.id];
    if (!state) return;
    state.saving = true;

    const dto: GradeDto = {
      submissionId: submission.id,
      marksObtained: state.marks,
      feedback: state.feedback
    };

    this.assignmentService.grade(dto).subscribe({
      next: () => {
        state.saving = false;
        submission.marksObtained = state.marks;
        submission.feedback = state.feedback;
        this.success = `Graded ${submission.studentName || 'student'} successfully!`;
        setTimeout(() => this.success = '', 3000);
      },
      error: () => {
        state.saving = false;
        this.error = 'Grading failed. Please try again.';
      }
    });
  }

  get gradedCount(): number {
    return this.submissions.filter(s => s.marksObtained != null).length;
  }

  getPercentage(marks: number | undefined): number {
    if (!this.assignment || !marks) return 0;
    return Math.round((marks / this.assignment.maxMarks) * 100);
  }

  getGradeColor(pct: number): string {
    if (pct >= 80) return 'success';
    if (pct >= 60) return 'primary';
    if (pct >= 40) return 'warning';
    return 'danger';
  }

  getFileUrl(url: string): string {
    return this.fileUploadService.getFileUrl(url);
  }

  downloadFile(url: string): void {
    window.open(this.getFileUrl(url), '_blank');
  }
}
