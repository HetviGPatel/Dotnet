import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AssignmentService } from '../../services/assignment.service';
import { ClassService } from '../../services/class.service';
import { FileUploadService } from '../../services/file-upload.service';
import { ClassDto } from '../../models/class.model';
import { AssignmentDto } from '../../models/assignment.model';

@Component({
  selector: 'app-create-assignment',
  templateUrl: './create-assignment.component.html',
  styleUrls: ['./create-assignment.component.css']
})
export class CreateAssignmentComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  assignments: AssignmentDto[] = [];
  loading = true;
  saving = false;
  uploading = false;
  error = '';
  success = '';
  selectedFile: File | null = null;
  selectedFileName = '';

  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private assignmentService: AssignmentService,
    private classService: ClassService,
    private fileUploadService: FileUploadService
  ) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 7);

    this.form = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      dueDate: [tomorrow.toISOString().split('T')[0], Validators.required],
      maxMarks: [100, [Validators.required, Validators.min(1)]],
      attachmentUrl: ['']
    });
  }

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.classService.getById(this.classId).subscribe({
      next: cls => { this.cls = cls; this.loading = false; },
      error: () => { this.loading = false; }
    });
    this.loadAssignments();
  }

  loadAssignments(): void {
    this.assignmentService.getByClass(this.classId).subscribe({
      next: list => { this.assignments = list; }
    });
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 
                           'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        this.error = 'Invalid file type. Please upload PDF, JPG, PNG, DOC, or DOCX files.';
        return;
      }

      // Validate file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        this.error = 'File size exceeds 10MB limit.';
        return;
      }

      this.selectedFile = file;
      this.selectedFileName = file.name;
      this.error = '';
    }
  }

  removeFile(): void {
    this.selectedFile = null;
    this.selectedFileName = '';
    this.form.patchValue({ attachmentUrl: '' });
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    
    // Frontend validation for due date
    const dueDate = new Date(this.form.value.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    
    if (dueDate < today) {
      this.error = 'Due date cannot be in the past. Please select today or a future date.';
      return;
    }
    
    // Validate max marks
    if (this.form.value.maxMarks <= 0) {
      this.error = 'Maximum marks must be greater than 0';
      return;
    }
    
    this.saving = true;
    this.error = '';

    try {
      // Upload file if selected
      if (this.selectedFile) {
        this.uploading = true;
        const uploadResult = await this.fileUploadService.uploadAssignmentFile(this.selectedFile).toPromise();
        this.form.patchValue({ attachmentUrl: uploadResult?.url });
        this.uploading = false;
      }

      const dto = { ...this.form.value, classId: this.classId };
      this.assignmentService.create(dto).subscribe({
        next: created => {
          this.assignments.unshift(created);
          this.form.patchValue({ title: '', description: '', attachmentUrl: '' });
          this.selectedFile = null;
          this.selectedFileName = '';
          this.saving = false;
          this.success = 'Assignment created successfully!';
          setTimeout(() => this.success = '', 3000);
        },
        error: err => {
          this.saving = false;
          this.error = err.error?.message || 'Failed to create assignment.';
        }
      });
    } catch (err: any) {
      this.saving = false;
      this.uploading = false;
      this.error = err.error?.message || 'Failed to upload file.';
    }
  }

  getFileUrl(url: string): string {
    return this.fileUploadService.getFileUrl(url);
  }

  downloadFile(url: string): void {
    window.open(this.getFileUrl(url), '_blank');
  }

  deleteAssignment(id: string): void {
    if (!confirm('Delete this assignment?')) return;
    this.assignmentService.delete(id).subscribe({
      next: () => { this.assignments = this.assignments.filter(a => a.id !== id); }
    });
  }

  viewSubmissions(assignmentId: string): void {
    this.router.navigate(['/teacher/assignment', assignmentId, 'submissions']);
  }

  isDueSoon(dueDateStr: string): boolean {
    const due = new Date(dueDateStr);
    const diff = (due.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 3;
  }

  isPastDue(dueDateStr: string): boolean {
    return new Date(dueDateStr) < new Date();
  }
}
