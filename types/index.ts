/**
 * Core Type Definitions for StudyHub
 *
 * This file contains shared TypeScript types and interfaces used throughout the application.
 */

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  major?: string;
  year?: number;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  githubUsername?: string;
  linkedinUrl?: string;
  lookingForTeam: boolean;
  preferredTeamSize?: number;
  techStack: string[];
}

// Course Types
export interface Course {
  id: string;
  canvasCourseId: string;
  code: string;
  name: string;
  semester: string;
  instructor?: string;
  syncStatus: 'syncing' | 'synced' | 'error';
  lastSyncAt?: Date;
}

export interface CourseMaterial {
  id: string;
  courseId: string;
  title: string;
  type: 'lecture' | 'assignment' | 'announcement' | 'exam' | 'resource';
  description?: string;
  url?: string;
  dueDate?: Date;
  publishedAt: Date;
  aiSummary?: string;
}

// Team Matching Types
export interface TeamProfile {
  userId: string;
  githubData?: GitHubProfile;
  techStack: string[];
  activityScore: number;
  projectCount: number;
  lookingForTeam: boolean;
  preferredTeamSize?: number;
  availability?: string;
}

export interface GitHubProfile {
  username: string;
  avatarUrl: string;
  bio?: string;
  publicRepos: number;
  followers: number;
  topLanguages: { language: string; percentage: number }[];
  recentActivity: number;
}

export interface TeamMatch {
  id: string;
  courseId: string;
  userId: string;
  matchedUserId: string;
  matchScore: number;
  matchReasons: string[];
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}

// API Key Types
export interface APIKeys {
  canvasApiKey?: string;
  openaiApiKey?: string;
  githubToken?: string;
}

// AI Types
export interface AIQuiz {
  id: string;
  courseId: string;
  materialId?: string;
  title: string;
  questions: QuizQuestion[];
  createdAt: Date;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}
