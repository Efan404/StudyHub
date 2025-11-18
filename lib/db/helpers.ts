/**
 * Database Helper Functions
 *
 * Common database operations and utilities
 */

import { prisma } from './prisma';

/**
 * Get user by email
 */
export async function getUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email },
  });
}

/**
 * Get user with team profile
 */
export async function getUserWithTeamProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      teamProfile: true,
    },
  });
}

/**
 * Get user's enrolled courses
 */
export async function getUserCourses(userId: string) {
  const enrollments = await prisma.courseEnrollment.findMany({
    where: { userId },
    include: {
      course: {
        include: {
          _count: {
            select: {
              materials: true,
            },
          },
        },
      },
    },
    orderBy: {
      enrolledAt: 'desc',
    },
  });

  return enrollments.map((enrollment) => enrollment.course);
}

/**
 * Get course materials with upcoming deadlines
 */
export async function getUpcomingDeadlines(userId: string, daysAhead = 7) {
  const userCourses = await getUserCourses(userId);
  const courseIds = userCourses.map((c) => c.id);

  const now = new Date();
  const future = new Date();
  future.setDate(future.getDate() + daysAhead);

  return prisma.courseMaterial.findMany({
    where: {
      courseId: { in: courseIds },
      dueDate: {
        gte: now,
        lte: future,
      },
    },
    include: {
      course: true,
    },
    orderBy: {
      dueDate: 'asc',
    },
  });
}

/**
 * Get team matches for a user in a specific course
 */
export async function getTeamMatchesForCourse(userId: string, courseId: string) {
  return prisma.teamMatch.findMany({
    where: {
      courseId,
      OR: [{ requesterId: userId }, { matchedUserId: userId }],
    },
    include: {
      requester: {
        select: {
          id: true,
          name: true,
          email: true,
          teamProfile: true,
        },
      },
      matchedUser: {
        select: {
          id: true,
          name: true,
          email: true,
          teamProfile: true,
        },
      },
      course: true,
    },
    orderBy: {
      matchScore: 'desc',
    },
  });
}

/**
 * Get unread notifications for user
 */
export async function getUnreadNotifications(userId: string) {
  return prisma.notification.findMany({
    where: {
      userId,
      read: false,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

/**
 * Mark notification as read
 */
export async function markNotificationAsRead(notificationId: string) {
  return prisma.notification.update({
    where: { id: notificationId },
    data: { read: true },
  });
}

/**
 * Create audit log entry
 */
export async function createAuditLog(data: {
  userId?: string;
  action: string;
  resource?: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}) {
  return prisma.auditLog.create({
    data,
  });
}

/**
 * Get quiz with questions and results
 */
export async function getQuizWithDetails(quizId: string) {
  return prisma.quiz.findUnique({
    where: { id: quizId },
    include: {
      questions: {
        orderBy: { orderIndex: 'asc' },
      },
      results: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
}

/**
 * Get chat session with messages
 */
export async function getChatSession(sessionId: string) {
  return prisma.chatSession.findUnique({
    where: { id: sessionId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
}
