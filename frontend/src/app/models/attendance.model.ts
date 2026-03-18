// AttendanceStatus maps to C# enum: Present=0, Absent=1, Late=2
export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceDto {
  id: string;
  classId: string;
  studentId: string;
  studentName?: string;
  rollNumber?: string;
  className?: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceMarkDto {
  classId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceSummaryDto {
  studentId: string;
  studentName: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  totalDays: number;
}

export interface StudentAttendanceEntry {
  studentId: string;
  studentName?: string;
  rollNumber?: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface StudentWithAttendanceDto {
  studentId: string;
  studentName: string;
  rollNumber: string;
  status?: AttendanceStatus;
  remarks?: string;
  hasAttendance: boolean;
}
