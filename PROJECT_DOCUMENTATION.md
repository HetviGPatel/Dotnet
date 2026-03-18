# Smart Classroom System - Complete Project Documentation

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture](#architecture)
4. [Backend Structure](#backend-structure)
5. [Frontend Structure](#frontend-structure)
6. [Data Flow](#data-flow)
7. [Key Features](#key-features)
8. [Authentication & Authorization](#authentication--authorization)
9. [File Structure](#file-structure)
10. [API Endpoints](#api-endpoints)

---

## Project Overview

**Smart Classroom System** is a comprehensive web application for managing educational institutions. It provides separate interfaces for teachers and students to manage classes, assignments, attendance, and announcements.

### Purpose
- Streamline classroom management
- Enable digital assignment submission and grading
- Track student attendance
- Facilitate communication through announcements
- Provide role-based access control

---

## Technology Stack

### Backend
- **Framework**: ASP.NET Core 8.0 (C#)
- **Database**: SQLite with Entity Framework Core
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: BCrypt.Net 
- **API Documentation**: Swagger/OpenAPI
- **File Handling**: EPPlus (Excel), CSV parsing

### Frontend
- **Framework**: Angular 16
- **UI Library**: Bootstrap 5 + Bootstrap Icons
- **HTTP Client**: Angular HttpClient
- **Routing**: Angular Router
- **Forms**: Reactive Forms & Template-driven Forms
- **State Management**: Services with RxJS Observables

### Development Tools
- **Backend**: .NET CLI, Visual Studio Code
- **Frontend**: Angular CLI, Node.js, npm
- **Version Control**: Git

---

## Architecture

### High-Level Architecture
```
┌─────────────────┐         HTTP/REST API        ┌─────────────────┐
│                 │ ◄──────────────────────────► │                 │
│  Angular        │         JSON Data            │  ASP.NET Core   │
│  Frontend       │                              │  Backend        │
│  (Port 4200)    │                              │  (Port 5000)    │
│                 │                              │                 │
└─────────────────┘                              └────────┬────────┘
                                                          │
                                                          │
                                                   ┌──────▼──────┐
                                                   │   SQLite    │
                                                   │  Database   │
                                                   └─────────────┘
```

### Design Pattern
- **Backend**: Repository Pattern + MVC (Model-View-Controller)
- **Frontend**: Component-based architecture with Services
- **Communication**: RESTful API with JWT authentication

---

## Backend Structure

### Folder Organization
```
backend/
├── Controllers/          # API endpoints (HTTP request handlers)
├── Models/              # Database entities
├── Dtos/                # Data Transfer Objects
├── Repositories/        # Data access layer
├── Services/            # Business logic (Token service)
├── Data/                # Database context
├── Uploads/             # File storage
│   ├── Assignments/     # Assignment files
│   └── Submissions/     # Student submission files
├── Program.cs           # Application entry point
└── appsettings.json     # Configuration
```

### Key Components

#### 1. Models (Database Entities)
Located in `backend/Models/`

- **User.cs**: Base user entity (Email, Password, Role, FullName)
- **Class.cs**: Class information (Name, Subject, Schedule, Times, Days)
- **Student.cs**: Student enrollment (Links User to Class, RollNumber)
- **Assignment.cs**: Assignment details (Title, Description, DueDate, MaxMarks)
- **Submission.cs**: Student submissions (AnswerText, Attachment, IsLate, Marks)
- **Attendance.cs**: Attendance records (Date, Status, Remarks)
- **Announcement.cs**: Class announcements (Title, Content, Date)

#### 2. Controllers (API Endpoints)
Located in `backend/Controllers/`

- **AuthController.cs**: Registration, Login, JWT token generation
- **ClassesController.cs**: CRUD operations for classes, student enrollment
- **AssignmentsController.cs**: Assignment management, submissions, grading
- **AttendanceController.cs**: Mark attendance, view records, export reports
- **AnnouncementsController.cs**: Create and view announcements
- **UsersController.cs**: User management, bulk student upload
- **FileUploadController.cs**: Handle file uploads for assignments/submissions

#### 3. Repositories (Data Access)
Located in `backend/Repositories/`

Each repository implements an interface (IRepository pattern):
- **AuthRepository**: User authentication queries
- **ClassRepository**: Class and student enrollment queries
- **AssignmentRepository**: Assignment and submission queries
- **AttendanceRepository**: Attendance queries and reports
- **AnnouncementRepository**: Announcement queries

#### 4. DTOs (Data Transfer Objects)
Located in `backend/Dtos/`

Separate request/response models from database entities:
- **CreateDto**: For creating new records
- **UpdateDto**: For updating existing records
- **Dto**: For returning data to frontend

Example: `AssignmentCreateDto`, `AssignmentDto`, `SubmissionDto`

#### 5. Services
Located in `backend/Services/`

- **TokenService**: JWT token generation and validation
- **ITokenService**: Interface for token service

### Database Context
**ApplicationDbContext.cs** (`backend/Data/`)
- Configures Entity Framework Core
- Defines DbSets for all entities
- Handles database creation and migrations

---

## Frontend Structure

### Folder Organization
```
frontend/src/app/
├── auth/                    # Authentication components
│   ├── login/
│   └── register/
├── teacher/                 # Teacher-specific components
│   ├── teacher-classes/     # Class management
│   ├── create-assignment/   # Assignment creation
│   ├── view-submissions/    # Grade submissions
│   ├── take-attendance/     # Mark attendance
│   ├── attendance-overview/ # View attendance reports
│   ├── manage-students/     # Student enrollment
│   └── ...
├── student/                 # Student-specific components
│   ├── student-classes/     # View enrolled classes
│   ├── student-assignments/ # View/submit assignments
│   ├── view-attendance/     # View own attendance
│   └── ...
├── shared/                  # Shared components
│   ├── sidebar/            # Navigation sidebar
│   └── layout/             # Layout wrapper
├── services/               # HTTP services
│   ├── auth.service.ts
│   ├── class.service.ts
│   ├── assignment.service.ts
│   ├── attendance.service.ts
│   └── ...
├── models/                 # TypeScript interfaces
│   ├── user.model.ts
│   ├── class.model.ts
│   ├── assignment.model.ts
│   └── ...
├── guards/                 # Route guards
│   ├── auth.guard.ts
│   └── role.guard.ts
└── app-routing.module.ts   # Route configuration
```

### Key Components

#### 1. Services (HTTP Communication)
Located in `frontend/src/app/services/`

Each service handles API communication for a specific domain:

```typescript
// Example: assignment.service.ts
@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private apiUrl = `${environment.apiUrl}/assignments`;
  
  constructor(private http: HttpClient) {}
  
  create(dto: AssignmentCreateDto): Observable<AssignmentDto> {
    return this.http.post<AssignmentDto>(this.apiUrl, dto);
  }
  
  getByClass(classId: string): Observable<AssignmentDto[]> {
    return this.http.get<AssignmentDto[]>(`${this.apiUrl}/class/${classId}`);
  }
}
```

#### 2. Components
Each component consists of:
- **TypeScript file (.ts)**: Logic and data handling
- **HTML template (.html)**: UI structure
- **CSS file (.css)**: Component-specific styles

Example structure:
```typescript
export class TeacherClassesComponent implements OnInit {
  classes: ClassDto[] = [];
  loading = true;
  
  constructor(private classService: ClassService) {}
  
  ngOnInit(): void {
    this.loadClasses();
  }
  
  loadClasses(): void {
    this.classService.getByTeacher(this.teacherId).subscribe({
      next: classes => { this.classes = classes; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}
```

#### 3. Models (TypeScript Interfaces)
Located in `frontend/src/app/models/`

Define data structures matching backend DTOs:
```typescript
export interface ClassDto {
  id: string;
  className: string;
  teacherId: string;
  subject?: string;
  section?: string;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: string;
  room?: string;
  studentCount: number;
}
```

#### 4. Guards (Route Protection)
Located in `frontend/src/app/guards/`

- **AuthGuard**: Ensures user is logged in
- **RoleGuard**: Ensures user has correct role (Teacher/Student)

#### 5. Routing
**app-routing.module.ts**

Defines all application routes:
```typescript
const routes: Routes = [
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },
  {
    path: 'teacher',
    component: LayoutComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { role: 'Teacher' },
    children: [
      { path: 'classes', component: TeacherClassesComponent },
      { path: 'assignments', component: AssignmentsOverviewComponent },
      // ... more routes
    ]
  },
  // ... student routes
];
```

---

## Data Flow

### Example: Creating an Assignment

#### 1. User Action (Frontend)
```
Teacher clicks "Create Assignment" button
↓
Component shows form
↓
Teacher fills form and clicks "Submit"
```

#### 2. Component Logic (Frontend)
```typescript
// create-assignment.component.ts
onSubmit(): void {
  const dto: AssignmentCreateDto = {
    classId: this.classId,
    title: this.form.value.title,
    description: this.form.value.description,
    dueDate: this.form.value.dueDate,
    maxMarks: this.form.value.maxMarks
  };
  
  this.assignmentService.create(dto).subscribe({
    next: created => {
      this.success = 'Assignment created!';
      this.router.navigate(['/teacher/assignments']);
    },
    error: err => {
      this.error = err.error?.message || 'Failed to create';
    }
  });
}
```

#### 3. Service Call (Frontend)
```typescript
// assignment.service.ts
create(dto: AssignmentCreateDto): Observable<AssignmentDto> {
  return this.http.post<AssignmentDto>(
    `${this.apiUrl}`,  // http://localhost:5000/api/assignments
    dto,
    { headers: { 'Authorization': `Bearer ${token}` } }
  );
}
```

#### 4. HTTP Request
```
POST http://localhost:5000/api/assignments
Headers: Authorization: Bearer eyJhbGc...
Body: {
  "classId": "guid",
  "title": "Math Homework",
  "description": "Chapter 5 exercises",
  "dueDate": "2026-03-20",
  "maxMarks": 100
}
```

#### 5. Controller (Backend)
```csharp
// AssignmentsController.cs
[HttpPost]
[Authorize(Roles = "Teacher")]
public async Task<IActionResult> Create([FromBody] AssignmentCreateDto dto)
{
    // Validate
    if (dto.DueDate.Date < DateTime.Today)
        return BadRequest(new { message = "Due date cannot be in past" });
    
    // Create entity
    var assignment = new Assignment {
        ClassId = dto.ClassId,
        Title = dto.Title,
        // ... map other fields
    };
    
    // Save to database
    var created = await _assignmentRepo.CreateAsync(assignment);
    
    // Return response
    return CreatedAtAction(nameof(GetById), 
        new { id = created.Id }, 
        MapAssignment(created));
}
```

#### 6. Repository (Backend)
```csharp
// AssignmentRepository.cs
public async Task<Assignment> CreateAsync(Assignment assignment)
{
    assignment.Id = Guid.NewGuid();
    assignment.CreatedAt = DateTime.UtcNow;
    
    _context.Assignments.Add(assignment);
    await _context.SaveChangesAsync();
    
    return assignment;
}
```

#### 7. Database
```sql
INSERT INTO Assignments (Id, ClassId, Title, Description, DueDate, MaxMarks, CreatedAt)
VALUES ('guid', 'class-guid', 'Math Homework', 'Chapter 5', '2026-03-20', 100, '2026-03-14');
```

#### 8. Response Flow
```
Database → Repository → Controller → HTTP Response
↓
Frontend Service receives response
↓
Component updates UI
↓
User sees success message
```

---

## Key Features

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (Teacher/Student)
- Password hashing with BCrypt
- Token stored in localStorage
- Auth guard protects routes

### 2. Class Management
- Teachers create classes with schedule details
- Days of week selection (checkboxes)
- Start/end time validation
- Student enrollment via manual add or Excel/CSV upload
- Duplicate class prevention

### 3. Assignment System
- Teachers create assignments with due dates
- File attachments supported
- Students submit text answers and/or files
- Late submission detection (automatic)
- Grading with marks and feedback
- Validation: due date ≥ today, marks ≤ max marks

### 4. Attendance Tracking
- Teachers mark attendance (Present/Absent/Late)
- Bulk marking with "Mark All" buttons
- Date-based attendance records
- "Not Marked" status for unmarked dates
- Export to Excel/CSV (last 30 days)
- Summary statistics

### 5. Announcements
- Teachers post announcements to classes
- Students view announcements for enrolled classes
- Chronological display

### 6. File Management
- Upload assignment files (PDF, DOC, images)
- Upload submission files
- File size limit: 10MB
- Organized storage: `/Uploads/Assignments/` and `/Uploads/Submissions/`

### 7. Bulk Operations
- Upload students via Excel/CSV
- Export attendance reports
- Bulk attendance marking

---

## Authentication & Authorization

### Registration Flow
```
1. User fills registration form (email, password, fullName, role)
2. Frontend sends POST to /api/auth/register
3. Backend validates and hashes password with BCrypt
4. User saved to database
5. Success response returned
```

### Login Flow
```
1. User enters email and password
2. Frontend sends POST to /api/auth/login
3. Backend verifies credentials
4. If valid, generates JWT token with user info and role
5. Token returned to frontend
6. Frontend stores token in localStorage
7. Token included in all subsequent API requests
```

### JWT Token Structure
```json
{
  "sub": "user-guid",
  "email": "teacher@test.com",
  "role": "Teacher",
  "name": "John Doe",
  "exp": 1710432000
}
```

### Authorization
- **[Authorize]** attribute on controllers/actions
- **[Authorize(Roles = "Teacher")]** for teacher-only endpoints
- **[Authorize(Roles = "Student")]** for student-only endpoints
- Frontend guards prevent unauthorized route access

---

## File Structure

### Backend File Flow
```
Program.cs
  ↓ Configures services
  ↓ Sets up middleware
  ↓ Configures database
  ↓
Controllers
  ↓ Handle HTTP requests
  ↓ Validate input
  ↓ Call repositories
  ↓
Repositories
  ↓ Query database via EF Core
  ↓ Return entities
  ↓
ApplicationDbContext
  ↓ Entity Framework Core
  ↓
SQLite Database
```

### Frontend File Flow
```
main.ts
  ↓ Bootstraps Angular app
  ↓
AppModule
  ↓ Declares components
  ↓ Imports modules
  ↓ Configures routing
  ↓
AppRoutingModule
  ↓ Defines routes
  ↓ Applies guards
  ↓
Components
  ↓ Use services
  ↓ Display data
  ↓ Handle user input
  ↓
Services
  ↓ Make HTTP calls
  ↓ Return observables
  ↓
Backend API
```

---

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Classes
- `GET /api/classes` - Get all classes
- `GET /api/classes/teacher/{teacherId}` - Get teacher's classes
- `GET /api/classes/student-user/{userId}` - Get student's classes
- `GET /api/classes/{id}` - Get class by ID
- `POST /api/classes` - Create class (Teacher only)
- `PUT /api/classes/{id}` - Update class (Teacher only)
- `DELETE /api/classes/{id}` - Delete class (Teacher only)
- `POST /api/classes/{classId}/students/{userId}` - Enroll student
- `DELETE /api/classes/{classId}/students/{userId}` - Remove student
- `GET /api/classes/{classId}/students` - Get class students

### Assignments
- `GET /api/assignments/{id}` - Get assignment by ID
- `GET /api/assignments/class/{classId}` - Get class assignments
- `POST /api/assignments` - Create assignment (Teacher only)
- `PUT /api/assignments/{id}` - Update assignment (Teacher only)
- `DELETE /api/assignments/{id}` - Delete assignment (Teacher only)
- `POST /api/assignments/submit` - Submit assignment (Student only)
- `GET /api/assignments/{assignmentId}/submissions` - Get submissions (Teacher only)
- `GET /api/assignments/student/{studentId}/submissions` - Get student submissions
- `POST /api/assignments/grade` - Grade submission (Teacher only)

### Attendance
- `POST /api/attendance/mark` - Mark single attendance
- `POST /api/attendance/mark-bulk` - Mark bulk attendance
- `GET /api/attendance/class/{classId}/students-with-attendance/{date}` - Get students with attendance
- `GET /api/attendance/class/{classId}/date/{date}` - Get attendance by date
- `GET /api/attendance/student/{studentId}` - Get student attendance
- `GET /api/attendance/student/{studentId}/summary/{classId}` - Get attendance summary
- `GET /api/attendance/export/class/{classId}` - Export Excel report
- `GET /api/attendance/export/class/{classId}/csv` - Export CSV report

### Announcements
- `GET /api/announcements/class/{classId}` - Get class announcements
- `GET /api/announcements/student/{studentId}` - Get student announcements
- `POST /api/announcements` - Create announcement (Teacher only)
- `DELETE /api/announcements/{id}` - Delete announcement (Teacher only)

### Users
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `GET /api/users/students` - Get all students
- `POST /api/users/upload-students` - Bulk upload students (Excel/CSV)

### File Upload
- `POST /api/fileupload/assignment` - Upload assignment file
- `POST /api/fileupload/submission` - Upload submission file

---

## Validation Rules

### Class Creation
- ✅ Class name required
- ✅ Class date ≥ today (cannot be past)
- ✅ Start time < End time
- ✅ Both times required if one is provided
- ✅ No duplicate classes (all fields match)

### Assignment Creation
- ✅ Title required
- ✅ Due date ≥ today
- ✅ Max marks > 0

### Assignment Grading
- ✅ Marks obtained ≥ 0
- ✅ Marks obtained ≤ max marks

### Attendance
- ✅ Status required (Present/Absent/Late)
- ✅ Date required

### File Upload
- ✅ File size ≤ 10MB
- ✅ Allowed types: PDF, JPG, PNG, DOC, DOCX, TXT

---

## Summary

This Smart Classroom System is a full-stack web application that demonstrates:

1. **Clean Architecture**: Separation of concerns with Controllers, Repositories, Services
2. **RESTful API Design**: Standard HTTP methods and status codes
3. **Security**: JWT authentication, password hashing, role-based authorization
4. **Modern Frontend**: Component-based Angular with reactive programming
5. **Data Validation**: Both client-side and server-side validation
6. **File Handling**: Upload, storage, and download of files
7. **Reporting**: Excel/CSV export functionality
8. **User Experience**: Responsive UI, loading states, error handling

The system provides a complete solution for managing educational institutions with separate interfaces for teachers and students, comprehensive features for class management, assignments, attendance tracking, and communication.
