import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthInterceptor } from './interceptors/auth.interceptor';

// Shared
import { NavbarComponent } from './shared/navbar/navbar.component';
import { SidebarComponent } from './shared/sidebar/sidebar.component';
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

@NgModule({
  declarations: [
    AppComponent,
    NavbarComponent,
    SidebarComponent,
    LayoutComponent,
    // Auth
    LoginComponent,
    RegisterComponent,
    // Teacher
    TeacherDashboardComponent,
    TeacherClassesComponent,
    TakeAttendanceComponent,
    CreateAssignmentComponent,
    ViewSubmissionsComponent,
    CreateAnnouncementComponent,
    ManageStudentsComponent,
    StudentsOverviewComponent,
    AnnouncementsOverviewComponent,
    AssignmentsOverviewComponent,
    TeacherAttendanceOverviewComponent,
    // Student
    StudentDashboardComponent,
    StudentClassesComponent,
    ViewAttendanceComponent,
    StudentAssignmentsComponent,
    ViewAnnouncementsComponent,
    AttendanceOverviewComponent,
    StudentAssignmentsOverviewComponent,
    StudentAnnouncementsOverviewComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
