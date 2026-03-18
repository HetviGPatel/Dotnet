export interface ClassDto {
  id: string;
  className: string;
  teacherId: string;
  teacherName?: string;
  section?: string;
  subject?: string;
  studentCount: number;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: string;
  room?: string;
  createdAt: string;
  schedule?: string;
  nextClassDate?: string;
}

export interface ClassCreateDto {
  className: string;
  teacherId: string;
  section?: string;
  subject?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: string;
  room?: string;
}

export interface ClassUpdateDto {
  className: string;
  section?: string;
  subject?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  daysOfWeek?: string;
  room?: string;
}
