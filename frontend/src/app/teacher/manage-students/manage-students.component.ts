import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClassService } from '../../services/class.service';
import { UserService, UserSearchResult } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';
import { ClassDto } from '../../models/class.model';

interface StudentInfo {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  rollNumber: string;
  enrollmentNo: string;
  department?: string;
}

@Component({
  selector: 'app-manage-students',
  templateUrl: './manage-students.component.html',
  styleUrls: ['./manage-students.component.css']
})
export class ManageStudentsComponent implements OnInit {
  classId = '';
  cls: ClassDto | null = null;
  students: StudentInfo[] = [];
  
  loading = true;
  saving = false;
  error = '';
  success = '';
  
  addStudentForm: FormGroup;
  showAddForm = false;
  showOptionalFields = false;
  searchResults: UserSearchResult[] = [];
  searching = false;
  hasSearched = false;
  searchTimeout: any;
  
  // Excel upload properties
  uploadingExcel = false;
  uploadResults: any = null;

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private classService: ClassService,
    private userService: UserService,
    private authService: AuthService
  ) {
    this.addStudentForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      rollNumber: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.classId = this.route.snapshot.paramMap.get('classId') || '';
    this.loadClassDetails();
    this.loadStudents();
  }

  loadClassDetails(): void {
    this.classService.getById(this.classId).subscribe({
      next: cls => this.cls = cls,
      error: (err) => {
        console.error('Failed to load class details:', err);
        this.error = 'Failed to load class details';
      }
    });
  }

  loadStudents(): void {
    this.loading = true;
    this.error = '';
    
    this.classService.getClassStudents(this.classId).subscribe({
      next: (data) => {
        this.students = data.map((s: any) => ({
          id: s.id,
          userId: s.userId,
          fullName: s.fullName,
          email: s.email,
          rollNumber: s.rollNumber,
          enrollmentNo: s.enrollmentNo,
          department: s.department
        }));
        this.loading = false;
        console.log('✅ Loaded students:', this.students);
      },
      error: (err) => {
        console.error('❌ Failed to load students:', err);
        this.loading = false;
        this.error = 'Failed to load students';
      }
    });
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
    if (!this.showAddForm) {
      this.addStudentForm.reset();
      this.searchResults = [];
      this.hasSearched = false;
      this.showOptionalFields = false;
    }
  }

  onEmailInput(): void {
    const email = this.addStudentForm.value.email;
    
    // Clear previous search timeout
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    // Reset search state
    this.searchResults = [];
    this.hasSearched = false;
    this.showOptionalFields = false;

    if (!email || email.length < 3 || !email.includes('@')) {
      return;
    }

    // Debounce search
    this.searchTimeout = setTimeout(() => {
      this.searchForExistingStudent(email);
    }, 500);
  }

  searchForExistingStudent(email: string): void {
    this.searching = true;
    this.hasSearched = false;

    this.userService.searchUsers(email).subscribe({
      next: (results) => {
        this.searchResults = results.filter(user => 
          user.role === 'Student' && 
          user.email.toLowerCase() === email.toLowerCase() &&
          !this.students.some(student => student.userId === user.id)
        );
        this.searching = false;
        this.hasSearched = true;
        
        // Show optional fields if no existing user found
        this.showOptionalFields = this.searchResults.length === 0;
        
        console.log('Search results:', this.searchResults);
      },
      error: (err) => {
        console.error('Search failed:', err);
        this.searching = false;
        this.hasSearched = true;
        this.searchResults = [];
        this.showOptionalFields = true;
      }
    });
  }

  addExistingStudent(user: UserSearchResult): void {
    const rollNumber = this.addStudentForm.get('rollNumber')?.value;
    if (!rollNumber) {
      this.error = 'Please enter a roll number';
      return;
    }

    this.saving = true;
    this.error = '';
    this.success = '';

    this.userService.addStudentByEmail(
      this.classId,
      user.email,
      rollNumber,
      user.fullName,
      user.department
    ).subscribe({
      next: (result) => {
        this.saving = false;
        this.success = `${user.fullName} added to class successfully!`;
        this.resetForm();
        this.loadStudents();
        setTimeout(() => this.success = '', 5000);
      },
      error: (err) => {
        this.saving = false;
        this.error = err.error?.message || 'Failed to add student';
      }
    });
  }

  addStudentByEmail(): void {
    if (!this.addStudentForm.valid || this.searchResults.length === 0) {
      this.error = 'Please search for a registered student first';
      return;
    }

    this.saving = true;
    this.error = '';
    this.success = '';

    const formData = this.addStudentForm.value;
    const user = this.searchResults[0]; // Use the found student

    this.userService.addStudentByEmail(
      this.classId,
      formData.email,
      formData.rollNumber,
      user.fullName,
      user.department
    ).subscribe({
      next: (result) => {
        this.saving = false;
        this.success = `${user.fullName} added to class successfully!`;
        this.resetForm();
        this.loadStudents();
        setTimeout(() => this.success = '', 5000);
      },
      error: (err) => {
        this.saving = false;
        this.error = err.error?.message || 'Failed to add student';
      }
    });
  }

  removeStudent(student: StudentInfo): void {
    if (!confirm(`Remove ${student.fullName} from this class?`)) return;

    this.classService.removeStudent(this.classId, student.userId).subscribe({
      next: () => {
        this.students = this.students.filter(s => s.id !== student.id);
        this.success = `${student.fullName} removed from class`;
        setTimeout(() => this.success = '', 3000);
      },
      error: (err) => {
        this.error = err.error?.message || 'Failed to remove student';
      }
    });
  }

  private resetForm(): void {
    this.addStudentForm.reset();
    this.showAddForm = false;
    this.searchResults = [];
    this.hasSearched = false;
    this.showOptionalFields = false;
  }

  onExcelFileSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');
    const isCsv = fileName.endsWith('.csv');

    if (!isExcel && !isCsv) {
      this.error = 'Please select an Excel file (.xlsx, .xls) or CSV file (.csv)';
      return;
    }

    this.uploadExcelFile(file);
  }

  uploadExcelFile(file: File): void {
    this.uploadingExcel = true;
    this.error = '';
    this.success = '';
    this.uploadResults = null;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('classId', this.classId);

    this.userService.uploadStudentsExcel(formData).subscribe({
      next: (response) => {
        this.uploadingExcel = false;
        this.uploadResults = response;
        
        if (response.successCount > 0) {
          this.success = `Successfully added ${response.successCount} student(s)`;
          this.loadStudents();
        }
        
        if (response.errorCount > 0) {
          this.error = `${response.errorCount} row(s) had errors. Check details below.`;
        }
      },
      error: (err) => {
        this.uploadingExcel = false;
        this.error = err.error?.message || 'Failed to upload Excel file';
      }
    });
  }

  downloadTemplate(): void {
    // Create a simple CSV template
    const headers = ['Email', 'Roll Number', 'Full Name (Optional)', 'Department (Optional)'];
    const sampleRow = ['student@example.com', 'ROLL001', 'John Doe', 'Computer Science'];
    
    const csvContent = [
      headers.join(','),
      sampleRow.join(',')
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'student-upload-template.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }
}