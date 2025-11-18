/**
 * Canvas Course Sync Service
 *
 * Syncs course data and materials from Canvas LMS to the database
 */

import { createCanvasClient, CanvasClient } from '@/lib/canvas-client';
import prisma from '@/lib/prisma';
import { MaterialType, SyncStatus } from '@prisma/client';

export interface SyncResult {
  success: boolean;
  coursesAdded: number;
  coursesUpdated: number;
  materialsAdded: number;
  errors: string[];
}

/**
 * Map Canvas material types to our MaterialType enum
 */
function mapMaterialType(canvasType: string): MaterialType {
  const typeMap: Record<string, MaterialType> = {
    Assignment: 'ASSIGNMENT',
    File: 'LECTURE',
    Page: 'RESOURCE',
    Discussion: 'RESOURCE',
    Quiz: 'EXAM',
    ExternalUrl: 'RESOURCE',
    ExternalTool: 'RESOURCE',
    SubHeader: 'RESOURCE',
  };

  return typeMap[canvasType] || 'RESOURCE';
}

/**
 * Sync all courses for a user
 */
export async function syncUserCourses(
  userId: string,
  canvasApiToken: string,
): Promise<SyncResult> {
  const result: SyncResult = {
    success: false,
    coursesAdded: 0,
    coursesUpdated: 0,
    materialsAdded: 0,
    errors: [],
  };

  try {
    // Create Canvas client
    const canvas = createCanvasClient(canvasApiToken);

    // Test connection
    const isConnected = await canvas.testConnection();
    if (!isConnected) {
      result.errors.push('Failed to connect to Canvas API. Please check your API token.');
      return result;
    }

    // Get all active courses
    const canvasCourses = await canvas.getCourses('active');

    // Sync each course
    for (const canvasCourse of canvasCourses) {
      try {
        // Check if course already exists
        const existingCourse = await prisma.course.findUnique({
          where: {
            userId_canvasCourseId: {
              userId,
              canvasCourseId: String(canvasCourse.id),
            },
          },
        });

        const courseData = {
          code: canvasCourse.course_code || 'UNKNOWN',
          name: canvasCourse.name,
          semester: canvasCourse.term?.name || 'Current',
          instructor: canvasCourse.teachers?.[0]?.display_name,
          syncStatus: SyncStatus.SYNCED,
          lastSyncAt: new Date(),
        };

        if (existingCourse) {
          // Update existing course
          await prisma.course.update({
            where: { id: existingCourse.id },
            data: courseData,
          });
          result.coursesUpdated++;
        } else {
          // Create new course
          await prisma.course.create({
            data: {
              userId,
              canvasCourseId: String(canvasCourse.id),
              ...courseData,
            },
          });
          result.coursesAdded++;
        }

        // Sync course materials
        const materialsCount = await syncCourseMaterials(
          userId,
          String(canvasCourse.id),
          canvas,
        );
        result.materialsAdded += materialsCount;
      } catch (error) {
        console.error(`Error syncing course ${canvasCourse.id}:`, error);
        result.errors.push(`Failed to sync course ${canvasCourse.name}`);

        // Mark course as error
        await prisma.course.updateMany({
          where: {
            userId,
            canvasCourseId: String(canvasCourse.id),
          },
          data: {
            syncStatus: SyncStatus.ERROR,
          },
        });
      }
    }

    result.success = result.errors.length === 0;
    return result;
  } catch (error) {
    console.error('Error syncing user courses:', error);
    result.errors.push('Failed to sync courses from Canvas');
    return result;
  }
}

/**
 * Sync materials for a specific course
 */
export async function syncCourseMaterials(
  userId: string,
  canvasCourseId: string,
  canvas: CanvasClient,
): Promise<number> {
  let materialsAdded = 0;

  try {
    // Get course from database
    const course = await prisma.course.findUnique({
      where: {
        userId_canvasCourseId: {
          userId,
          canvasCourseId,
        },
      },
    });

    if (!course) {
      throw new Error('Course not found in database');
    }

    // Update sync status
    await prisma.course.update({
      where: { id: course.id },
      data: { syncStatus: SyncStatus.SYNCING },
    });

    // Fetch assignments
    const assignments = await canvas.getAssignments(Number(canvasCourseId));

    for (const assignment of assignments) {
      try {
        const existingMaterial = await prisma.courseMaterial.findUnique({
          where: {
            courseId_canvasId: {
              courseId: course.id,
              canvasId: String(assignment.id),
            },
          },
        });

        const materialData = {
          title: assignment.name,
          type: 'ASSIGNMENT' as MaterialType,
          description: assignment.description,
          url: assignment.html_url,
          dueDate: assignment.due_at ? new Date(assignment.due_at) : null,
          publishedAt: new Date(),
        };

        if (!existingMaterial) {
          await prisma.courseMaterial.create({
            data: {
              courseId: course.id,
              canvasId: String(assignment.id),
              ...materialData,
            },
          });
          materialsAdded++;
        } else {
          await prisma.courseMaterial.update({
            where: { id: existingMaterial.id },
            data: materialData,
          });
        }
      } catch (error) {
        console.error(`Error syncing assignment ${assignment.id}:`, error);
      }
    }

    // Fetch modules and their items
    const modules = await canvas.getModules(Number(canvasCourseId));

    for (const module of modules) {
      try {
        const items = await canvas.getModuleItems(Number(canvasCourseId), module.id);

        for (const item of items) {
          try {
            const existingMaterial = await prisma.courseMaterial.findUnique({
              where: {
                courseId_canvasId: {
                  courseId: course.id,
                  canvasId: `module_${item.id}`,
                },
              },
            });

            const materialData = {
              title: item.title,
              type: mapMaterialType(item.type),
              url: item.html_url || item.url,
              publishedAt: new Date(),
            };

            if (!existingMaterial) {
              await prisma.courseMaterial.create({
                data: {
                  courseId: course.id,
                  canvasId: `module_${item.id}`,
                  ...materialData,
                },
              });
              materialsAdded++;
            } else {
              await prisma.courseMaterial.update({
                where: { id: existingMaterial.id },
                data: materialData,
              });
            }
          } catch (error) {
            console.error(`Error syncing module item ${item.id}:`, error);
          }
        }
      } catch (error) {
        console.error(`Error syncing module ${module.id}:`, error);
      }
    }

    // Fetch announcements
    const announcements = await canvas.getAnnouncements(Number(canvasCourseId));

    for (const announcement of announcements) {
      try {
        const existingMaterial = await prisma.courseMaterial.findUnique({
          where: {
            courseId_canvasId: {
              courseId: course.id,
              canvasId: `announcement_${announcement.id}`,
            },
          },
        });

        const materialData = {
          title: announcement.title,
          type: 'ANNOUNCEMENT' as MaterialType,
          description: announcement.message,
          url: announcement.html_url,
          publishedAt: new Date(announcement.posted_at),
        };

        if (!existingMaterial) {
          await prisma.courseMaterial.create({
            data: {
              courseId: course.id,
              canvasId: `announcement_${announcement.id}`,
              ...materialData,
            },
          });
          materialsAdded++;
        } else {
          await prisma.courseMaterial.update({
            where: { id: existingMaterial.id },
            data: materialData,
          });
        }
      } catch (error) {
        console.error(`Error syncing announcement ${announcement.id}:`, error);
      }
    }

    // Update sync status
    await prisma.course.update({
      where: { id: course.id },
      data: {
        syncStatus: SyncStatus.SYNCED,
        lastSyncAt: new Date(),
      },
    });

    return materialsAdded;
  } catch (error) {
    console.error(`Error syncing materials for course ${canvasCourseId}:`, error);
    throw error;
  }
}

/**
 * Sync a single course by Canvas ID
 */
export async function syncSingleCourse(
  userId: string,
  canvasCourseId: string,
  canvasApiToken: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    const canvas = createCanvasClient(canvasApiToken);

    // Get course details
    const canvasCourse = await canvas.getCourse(Number(canvasCourseId));

    // Upsert course
    await prisma.course.upsert({
      where: {
        userId_canvasCourseId: {
          userId,
          canvasCourseId,
        },
      },
      create: {
        userId,
        canvasCourseId,
        code: canvasCourse.course_code || 'UNKNOWN',
        name: canvasCourse.name,
        semester: canvasCourse.term?.name || 'Current',
        instructor: canvasCourse.teachers?.[0]?.display_name,
        syncStatus: SyncStatus.SYNCING,
      },
      update: {
        code: canvasCourse.course_code || 'UNKNOWN',
        name: canvasCourse.name,
        semester: canvasCourse.term?.name || 'Current',
        instructor: canvasCourse.teachers?.[0]?.display_name,
        syncStatus: SyncStatus.SYNCING,
      },
    });

    // Sync materials
    await syncCourseMaterials(userId, canvasCourseId, canvas);

    return { success: true };
  } catch (error) {
    console.error(`Error syncing single course ${canvasCourseId}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to sync course',
    };
  }
}
