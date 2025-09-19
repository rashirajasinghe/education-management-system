export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  avatar?: string;
  bio?: string;
  isEmailVerified: boolean;
  preferences?: {
    theme: 'light' | 'dark';
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    language: string;
  };
  enrolledCourses?: EnrolledCourse[];
  achievements?: Achievement[];
  createdAt: string;
}

export interface EnrolledCourse {
  course: Course;
  enrolledAt: string;
  progress: number;
  status: 'active' | 'completed' | 'dropped' | 'suspended';
}

export interface Course {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  duration: number;
  price: number;
  currency: string;
  thumbnail?: string;
  banner?: string;
  tags: string[];
  prerequisites: string[];
  learningObjectives: string[];
  modules: Module[];
  isPublished: boolean;
  isActive: boolean;
  enrollmentCount: number;
  rating: {
    average: number;
    count: number;
  };
  reviews: Review[];
  startDate?: string;
  endDate?: string;
  maxStudents: number;
  certificate: {
    enabled: boolean;
    template?: string;
    requirements: {
      minScore: number;
      minAttendance: number;
    };
  };
  aiFeatures: {
    personalizedContent: boolean;
    smartRecommendations: boolean;
    autoGrading: boolean;
    contentGeneration: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Module {
  id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  content: string;
  videoUrl?: string;
  duration?: number;
  order: number;
  isFree: boolean;
  resources: Resource[];
  quiz?: Quiz;
}

export interface Resource {
  title: string;
  url: string;
  type: 'pdf' | 'doc' | 'video' | 'link' | 'other';
}

export interface Quiz {
  questions: Question[];
  passingScore: number;
  timeLimit?: number;
}

export interface Question {
  id: string;
  question: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer' | 'essay';
  options?: string[];
  correctAnswer?: number | string;
  explanation?: string;
  points: number;
  required: boolean;
  order: number;
}

export interface Review {
  id: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  course: string;
  instructor: {
    id: string;
    firstName: string;
    lastName: string;
  };
  type: 'essay' | 'quiz' | 'project' | 'presentation' | 'lab' | 'discussion' | 'other';
  instructions: string;
  attachments: Attachment[];
  dueDate: string;
  availableFrom: string;
  points: number;
  weight: number;
  isGroupAssignment: boolean;
  maxGroupSize: number;
  allowLateSubmissions: boolean;
  latePenalty: number;
  rubric: Rubric[];
  questions: Question[];
  submissions: Submission[];
  isActive: boolean;
  isPublished: boolean;
  aiGrading: {
    enabled: boolean;
    criteria: string[];
    confidence: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface Rubric {
  criterion: string;
  description?: string;
  points: number;
  levels: RubricLevel[];
}

export interface RubricLevel {
  level: string;
  description: string;
  points: number;
}

export interface Submission {
  id: string;
  student: string;
  group?: string;
  answers: Answer[];
  submittedAt: string;
  isLate: boolean;
  grade?: Grade;
  status: 'submitted' | 'graded' | 'returned' | 'late';
}

export interface Answer {
  questionId: string;
  answer: any;
  files?: Attachment[];
}

export interface Grade {
  id: string;
  student: string;
  course: string;
  assignment?: string;
  type: 'assignment' | 'quiz' | 'exam' | 'participation' | 'project' | 'final';
  title: string;
  pointsEarned: number;
  pointsPossible: number;
  percentage: number;
  letterGrade: string;
  feedback?: string;
  gradedBy: {
    id: string;
    firstName: string;
    lastName: string;
  };
  gradedAt: string;
  isLate: boolean;
  latePenalty: number;
  rubricScores?: RubricScore[];
  aiGraded: boolean;
  aiConfidence?: number;
  aiFeedback?: string;
  isExcused: boolean;
  excusedReason?: string;
  isDropped: boolean;
  droppedReason?: string;
  isVisible: boolean;
  releasedAt: string;
  comments: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface RubricScore {
  criterion: string;
  pointsEarned: number;
  pointsPossible: number;
  feedback?: string;
}

export interface Comment {
  id: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
  };
  comment: string;
  createdAt: string;
  isInstructor: boolean;
}

export interface Achievement {
  id: string;
  type: string;
  title: string;
  description?: string;
  earnedAt: string;
  course?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'assignment' | 'grade' | 'announcement' | 'reminder';
  isRead: boolean;
  createdAt: string;
}

export interface ApiResponse<T> {
  message: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalPages: number;
  currentPage: number;
  total: number;
}
