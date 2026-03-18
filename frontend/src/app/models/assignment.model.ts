export interface AssignmentDto {
  id: string;
  classId: string;
  title: string;
  description?: string;
  dueDate: string;
  maxMarks: number;
  attachmentUrl?: string;
  createdAt: string;
  className?: string;
}

export interface AssignmentCreateDto {
  classId: string;
  title: string;
  description?: string;
  dueDate: string;
  maxMarks: number;
  attachmentUrl?: string;
}

export interface SubmissionDto {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName?: string;
  studentRollNumber?: string;
  answerText?: string;
  attachmentUrl?: string;
  submittedAt: string;
  isLate: boolean;
  marksObtained?: number;
  feedback?: string;
}

export interface SubmissionCreateDto {
  assignmentId: string;
  studentId: string;
  answerText?: string;
  attachmentUrl?: string;
}

export interface GradeDto {
  submissionId: string;
  marksObtained: number;
  feedback?: string;
}
