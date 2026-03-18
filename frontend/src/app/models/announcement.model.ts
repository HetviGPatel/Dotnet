// ImportanceLevel maps to C# enum: Low=0, Medium=1, High=2
export type ImportanceLevel = 'Low' | 'Medium' | 'High';

export interface AnnouncementDto {
  id: string;
  classId: string;
  title: string;
  content?: string;
  postedAt: string;
  importance: ImportanceLevel;
  className?: string;
}

export interface AnnouncementCreateDto {
  classId: string;
  title: string;
  content?: string;
  importance: ImportanceLevel;
}
