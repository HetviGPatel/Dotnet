import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AssignmentService } from '../../services/assignment.service';
import { ClassService } from '../../services/class.service';
import { FileUploadService } from '../../services/file-upload.service';
import { AssignmentDto, SubmissionDto, SubmissionCreateDto } from '../../models/assignment.model';
import { ClassDto } from '../../models/class.model';

interface AssignmentWithSubmission {
  assignment: AssignmentDto;
  submission?: SubmissionDto;
  submitting?: boolean;
  answerText?: string;
  showForm?: boolean;
  selectedFile?: File | null;
  selectedFileName?: string;
  uploading?: boolean;
}

@Component({
  selector: 'app-student-assignments',
  templateUrl: './student-assignments.component.html',
  styleUrls: ['./student-assignments.component.css']
})
export class StudentAssignmentsComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  items: AssignmentWithSubmission[] = [];
  loading = true;
  activeTab: 'pending' | 'submitted' = 'pending';
  error = '';
  success = '';

  get userId(): string { return this.authService.getUserId() || ''; }

  get pendingItems(): AssignmentWithSubmission[] {
    return this.items.filter(i => !i.submission && new Date(i.assignment.dueDate) >= new Date());
  }

  get submittedItems(): AssignmentWithSubmission[] {
    return this.items.filter(i => !!i.submission);
  }

  get pastDueItems(): AssignmentWithSubmission[] {
    return this.items.filter(i => !i.submission && new Date(i.assignment.dueDate) < new Date());
  }

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private assignmentService: AssignmentService,
    private classService: ClassService,
    private fileUploadService: FileUploadService
  ) {}

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.classService.getById(this.classId).subscribe({ next: cls => this.cls = cls });
    this.loadAssignments();
  }

  loadAssignments(): void {
    this.loading = true;

    this.assignmentService.getByClass(this.classId).subscribe({
      next: assignments => {
        console.log('📚 Assignments for class:', assignments);
        // Then load student's submissions
        this.assignmentService.getStudentSubmissions(this.userId).subscribe({
          next: submissions => {
            console.log('📝 Student submissions:', submissions);
            console.log('👤 User ID:', this.userId);
            
            const subMap = new Map(submissions.map(s => [s.assignmentId.toLowerCase(), s]));
            console.log('🗺️ Submission map:', Array.from(subMap.entries()));
            
            this.items = assignments.map(a => {
              const submission = subMap.get(a.id.toLowerCase());
              console.log(`🔍 Assignment ${a.id} (${a.title}) -> Submission:`, submission);
              return {
                assignment: a,
                submission: submission,
                answerText: '',
                showForm: false,
                selectedFile: null,
                selectedFileName: '',
                uploading: false
              };
            });
            
            console.log('✅ Final items:', this.items);
            this.loading = false;
          },
          error: (err) => {
            console.error('❌ Error loading submissions:', err);
            this.items = assignments.map(a => ({ 
              assignment: a,
              selectedFile: null,
              selectedFileName: '',
              uploading: false
            }));
            this.loading = false;
          }
        });
      },
      error: (err) => { 
        console.error('❌ Error loading assignments:', err);
        this.loading = false; 
      }
    });
  }

  onFileSelected(event: any, item: AssignmentWithSubmission): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 
                           'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                           'text/plain'];
      if (!allowedTypes.includes(file.type)) {
        this.error = 'Invalid file type. Please upload PDF, JPG, PNG, DOC, DOCX, or TXT files.';
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        this.error = 'File size exceeds 10MB limit.';
        return;
      }

      item.selectedFile = file;
      item.selectedFileName = file.name;
      this.error = '';
    }
  }

  removeFile(item: AssignmentWithSubmission): void {
    item.selectedFile = null;
    item.selectedFileName = '';
  }

  async submitAssignment(item: AssignmentWithSubmission): Promise<void> {
    if (!item.answerText?.trim() && !item.selectedFile) {
      this.error = 'Please write an answer or upload a file before submitting.';
      return;
    }
    
    item.submitting = true;
    this.error = '';

    try {
      let attachmentUrl = '';
      
      // Upload file if selected
      if (item.selectedFile) {
        item.uploading = true;
        const uploadResult = await this.fileUploadService.uploadSubmissionFile(item.selectedFile).toPromise();
        attachmentUrl = uploadResult?.url || '';
        item.uploading = false;
      }

      const dto: SubmissionCreateDto = {
        assignmentId: item.assignment.id,
        studentId: this.userId,
        answerText: item.answerText,
        attachmentUrl: attachmentUrl || undefined
      };

      this.assignmentService.submit(dto).subscribe({
        next: sub => {
          console.log('✅ Submission response:', sub);
          item.submission = sub;
          item.submitting = false;
          item.showForm = false;
          item.selectedFile = null;
          item.selectedFileName = '';
          this.success = `"${item.assignment.title}" submitted successfully!`;
          setTimeout(() => this.success = '', 3000);
        },
        error: err => {
          console.error('❌ Submission error:', err);
          item.submitting = false;
          item.uploading = false;
          this.error = err.error?.message || 'Submission failed.';
        }
      });
    } catch (err: any) {
      item.submitting = false;
      item.uploading = false;
      this.error = err.error?.message || 'Failed to upload file.';
    }
  }

  getFileUrl(url: string): string {
    return this.fileUploadService.getFileUrl(url);
  }

  downloadFile(url: string): void {
    window.open(this.getFileUrl(url), '_blank');
  }

  getGradePercent(sub: SubmissionDto, maxMarks: number): number {
    if (!sub.marksObtained) return 0;
    return Math.round((sub.marksObtained / maxMarks) * 100);
  }

  isDueSoon(dueDateStr: string): boolean {
    const diff = (new Date(dueDateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 3;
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

  getDueDateIcon(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'bi-exclamation-triangle-fill me-1';
    if (diffDays <= 1) return 'bi-alarm-fill me-1';
    if (diffDays <= 3) return 'bi-clock-fill me-1';
    return 'bi-calendar-event me-1';
  }

  getDueDateText(dueDateStr: string): string {
    const dueDate = new Date(dueDateStr);
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Due Today';
    if (diffDays === 1) return 'Due Tomorrow';
    if (diffDays <= 3) return 'Due Soon';
    return 'Upcoming';
  }
}
