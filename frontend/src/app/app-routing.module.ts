import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';
import { RoleGuard } from './guards/role.guard';
import { LayoutComponent } from './shared/layout/layout.component';

// Auth
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';

// Teacher
import { TeacherDashboardComponent } from './teacher/teacher-dashboard/teacher-dashboard.component';
import { TeacherClassesComponent } from './teacher/teacher-classes/teacher-classes.component';
import { TakeAttendanceComponent } from './teacher/take-attendance/take-attendance.component';
import { CreateAssignmentComponent } from './teacher/create-assignment/create-assignment.component';
import { ViewSubmissionsComponent } from './teacher/view-submissions/view-submissions.component';
import { CreateAnnouncementComponent } from './teacher/create-announcement/create-announcement.component';
import { ManageStudentsComponent } from './teacher/manage-students/manage-students.component';
import { StudentsOverviewComponent } from './teacher/students-overview/students-overview.component';
import { AnnouncementsOverviewComponent } from './teacher/announcements-overview/announcements-overview.component';
import { AssignmentsOverviewComponent } from './teacher/assignments-overview/assignments-overview.component';
import { AttendanceOverviewComponent as TeacherAttendanceOverviewComponent } from './teacher/attendance-overview/attendance-overview.component';

// Student
import { StudentDashboardComponent } from './student/student-dashboard/student-dashboard.component';
import { StudentClassesComponent } from './student/student-classes/student-classes.component';
import { ViewAttendanceComponent } from './student/view-attendance/view-attendance.component';
import { StudentAssignmentsComponent } from './student/student-assignments/student-assignments.component';
import { ViewAnnouncementsComponent } from './student/view-announcements/view-announcements.component';
import { AttendanceOverviewComponent } from './student/attendance-overview/attendance-overview.component';
import { AssignmentsOverviewComponent as StudentAssignmentsOverviewComponent } from './student/assignments-overview/assignments-overview.component';
import { AnnouncementsOverviewComponent as StudentAnnouncementsOverviewComponent } from './student/announcements-overview/announcements-overview.component';

const routes: Routes = [
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  { 
    path: 'auth',
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'register', component: RegisterComponent }
    ]
  },

  // Teacher routes with layout
  {
    path: 'teacher',
    component: LayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'Teacher' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: TeacherDashboardComponent },
      { path: 'classes', component: TeacherClassesComponent },
      { path: 'assignments', component: AssignmentsOverviewComponent },
      { path: 'attendance', component: TeacherAttendanceOverviewComponent },
      { path: 'announcements', component: AnnouncementsOverviewComponent },
      { path: 'class/:classId/students', component: ManageStudentsComponent },
      { path: 'class/:classId/attendance', component: TakeAttendanceComponent },
      { path: 'class/:classId/create-assignment', component: CreateAssignmentComponent },
      { path: 'assignment/:assignmentId/submissions', component: ViewSubmissionsComponent },
      { path: 'class/:classId/announcements', component: CreateAnnouncementComponent },
    ]
  },

  // Student routes with layout
  {
    path: 'student',
    component: LayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'Student' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: StudentDashboardComponent },
      { path: 'classes', component: StudentClassesComponent },
      { path: 'attendance', component: AttendanceOverviewComponent },
      { path: 'assignments', component: StudentAssignmentsOverviewComponent },
      { path: 'announcements', component: StudentAnnouncementsOverviewComponent },
      { path: 'class/:classId/attendance', component: ViewAttendanceComponent },
      { path: 'class/:classId/assignments', component: StudentAssignmentsComponent },
      { path: 'class/:classId/announcements', component: ViewAnnouncementsComponent },
    ]
  },

  // Fallback
  { path: '**', redirectTo: '/auth/login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
