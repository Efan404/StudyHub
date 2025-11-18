/**
 * Canvas LMS API Client
 *
 * Wrapper for Canvas API to fetch courses, assignments, and materials
 * Documentation: https://canvas.instructure.com/doc/api/
 */

import axios, { AxiosInstance, AxiosError } from 'axios';

export interface CanvasConfig {
  apiUrl: string;
  apiToken: string;
}

export interface CanvasCourse {
  id: number;
  name: string;
  course_code: string;
  workflow_state: string;
  term?: {
    name: string;
  };
  teachers?: Array<{
    id: number;
    display_name: string;
  }>;
}

export interface CanvasAssignment {
  id: number;
  name: string;
  description?: string;
  due_at?: string;
  html_url: string;
  course_id: number;
  published: boolean;
  assignment_group_id?: number;
}

export interface CanvasModule {
  id: number;
  name: string;
  position: number;
  unlock_at?: string;
  require_sequential_progress: boolean;
  published: boolean;
}

export interface CanvasModuleItem {
  id: number;
  module_id: number;
  position: number;
  title: string;
  type: string; // 'File' | 'Page' | 'Discussion' | 'Assignment' | 'Quiz' | 'SubHeader' | 'ExternalUrl' | 'ExternalTool'
  content_id?: number;
  html_url?: string;
  url?: string;
  published: boolean;
}

export interface CanvasAnnouncement {
  id: number;
  title: string;
  message: string;
  posted_at: string;
  author: {
    id: number;
    display_name: string;
  };
  html_url: string;
}

export interface CanvasFile {
  id: number;
  display_name: string;
  filename: string;
  url: string;
  size: number;
  'content-type': string;
  created_at: string;
  updated_at: string;
}

export class CanvasAPIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: unknown,
  ) {
    super(message);
    this.name = 'CanvasAPIError';
  }
}

export class CanvasClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor(config: CanvasConfig) {
    this.baseUrl = config.apiUrl;
    this.client = axios.create({
      baseURL: config.apiUrl,
      headers: {
        Authorization: `Bearer ${config.apiToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000, // 30 seconds
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response) {
          throw new CanvasAPIError(
            `Canvas API error: ${error.message}`,
            error.response.status,
            error.response.data,
          );
        } else if (error.request) {
          throw new CanvasAPIError('No response from Canvas API');
        } else {
          throw new CanvasAPIError(`Request error: ${error.message}`);
        }
      },
    );
  }

  /**
   * Get all active courses for the authenticated user
   */
  async getCourses(enrollmentState: 'active' | 'completed' | 'all' = 'active'): Promise<CanvasCourse[]> {
    try {
      const response = await this.client.get<CanvasCourse[]>('/courses', {
        params: {
          enrollment_state: enrollmentState,
          include: ['term', 'teachers'],
          per_page: 100,
        },
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  }

  /**
   * Get a specific course by ID
   */
  async getCourse(courseId: number): Promise<CanvasCourse> {
    try {
      const response = await this.client.get<CanvasCourse>(`/courses/${courseId}`, {
        params: {
          include: ['term', 'teachers'],
        },
      });

      return response.data;
    } catch (error) {
      console.error(`Error fetching course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Get all assignments for a course
   */
  async getAssignments(courseId: number): Promise<CanvasAssignment[]> {
    try {
      const response = await this.client.get<CanvasAssignment[]>(
        `/courses/${courseId}/assignments`,
        {
          params: {
            per_page: 100,
            order_by: 'due_at',
          },
        },
      );

      return response.data;
    } catch (error) {
      console.error(`Error fetching assignments for course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Get all modules for a course
   */
  async getModules(courseId: number): Promise<CanvasModule[]> {
    try {
      const response = await this.client.get<CanvasModule[]>(`/courses/${courseId}/modules`, {
        params: {
          per_page: 100,
        },
      });

      return response.data;
    } catch (error) {
      console.error(`Error fetching modules for course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Get all items in a module
   */
  async getModuleItems(courseId: number, moduleId: number): Promise<CanvasModuleItem[]> {
    try {
      const response = await this.client.get<CanvasModuleItem[]>(
        `/courses/${courseId}/modules/${moduleId}/items`,
        {
          params: {
            per_page: 100,
          },
        },
      );

      return response.data;
    } catch (error) {
      console.error(`Error fetching module items for module ${moduleId}:`, error);
      throw error;
    }
  }

  /**
   * Get announcements for a course
   */
  async getAnnouncements(courseId: number, limit = 50): Promise<CanvasAnnouncement[]> {
    try {
      const response = await this.client.get<CanvasAnnouncement[]>(
        `/announcements`,
        {
          params: {
            context_codes: [`course_${courseId}`],
            per_page: limit,
          },
        },
      );

      return response.data;
    } catch (error) {
      console.error(`Error fetching announcements for course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Get files for a course
   */
  async getFiles(courseId: number): Promise<CanvasFile[]> {
    try {
      const response = await this.client.get<CanvasFile[]>(`/courses/${courseId}/files`, {
        params: {
          per_page: 100,
        },
      });

      return response.data;
    } catch (error) {
      console.error(`Error fetching files for course ${courseId}:`, error);
      throw error;
    }
  }

  /**
   * Test API connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.client.get('/users/self');
      return true;
    } catch (error) {
      console.error('Canvas API connection test failed:', error);
      return false;
    }
  }

  /**
   * Get current user profile
   */
  async getUserProfile(): Promise<{
    id: number;
    name: string;
    email: string;
    avatar_url?: string;
  }> {
    try {
      const response = await this.client.get('/users/self');
      return response.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }
}

/**
 * Create a Canvas client instance
 */
export function createCanvasClient(apiToken: string, apiUrl?: string): CanvasClient {
  const baseUrl = apiUrl || process.env.NEXT_PUBLIC_CANVAS_API_URL || 'https://canvas.cityu.edu.hk/api/v1';

  return new CanvasClient({
    apiUrl: baseUrl,
    apiToken,
  });
}
