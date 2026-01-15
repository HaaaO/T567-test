export enum AppState {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  REVIEW = 'REVIEW',
  APPROVED = 'APPROVED',
}

export interface CourseData {
  topic: string;
  content: string; // HTML content
  version: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
}
