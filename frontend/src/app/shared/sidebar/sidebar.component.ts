import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  userRole: string = '';
  userName: string = '';

  teacherMenuItems = [
    { icon: 'dashboard', label: 'Dashboard', route: '/teacher/dashboard' },
    { icon: 'school', label: 'My Classes', route: '/teacher/classes' },
    { icon: 'assignment', label: 'Assignments', route: '/teacher/assignments' },
    { icon: 'event_available', label: 'Attendance', route: '/teacher/attendance' },
    { icon: 'announcement', label: 'Announcements', route: '/teacher/announcements' }
  ];

  studentMenuItems = [
    { icon: 'dashboard', label: 'Dashboard', route: '/student/dashboard' },
    { icon: 'school', label: 'My Classes', route: '/student/classes' },
    { icon: 'assignment', label: 'Assignments', route: '/student/assignments' },
    { icon: 'event_available', label: 'Attendance', route: '/student/attendance' },
    { icon: 'announcement', label: 'Announcements', route: '/student/announcements' }
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.userRole = this.authService.getRole() || '';
    this.userName = this.authService.getFullName() || this.authService.getEmail() || '';
  }

  get menuItems() {
    return this.userRole === 'Teacher' ? this.teacherMenuItems : this.studentMenuItems;
  }

  logout(): void {
    this.authService.logout();
  }

  isActive(route: string): boolean {
    return this.router.url.startsWith(route);
  }
}
