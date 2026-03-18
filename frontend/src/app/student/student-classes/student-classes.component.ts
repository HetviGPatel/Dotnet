import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { ClassService } from '../../services/class.service';
import { ClassDto } from '../../models/class.model';

@Component({
  selector: 'app-student-classes',
  templateUrl: './student-classes.component.html',
  styleUrls: ['./student-classes.component.css']
})
export class StudentClassesComponent implements OnInit {
  classes: ClassDto[] = [];
  loading = true;

  get userId(): string { return this.authService.getUserId() || ''; }

  constructor(private authService: AuthService, private classService: ClassService) {}

  ngOnInit(): void {
    this.classService.getByStudentUser(this.userId).subscribe({
      next: cls => { this.classes = cls; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}
