/**
 * Canvas Sync API Route
 *
 * POST /api/canvas/sync
 * Syncs user's Canvas courses and materials
 */

import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import { syncUserCourses } from '@/services/canvas-sync';
import { checkRateLimit, canvasLimiter, getRateLimitIdentifier } from '@/lib/rate-limit';
import { createErrorResponse, createSuccessResponse } from '@/lib/security';
import { decryptApiKey } from '@/lib/security';
import prisma from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return createErrorResponse('Unauthorized', 401);
    }

    // Check rate limit
    const identifier = getRateLimitIdentifier(req, session.user.id);
    const rateLimitResult = await checkRateLimit(identifier, canvasLimiter);

    if (!rateLimitResult.success) {
      return createErrorResponse('Too many sync requests. Please try again later.', 429, {
        'Retry-After': String(rateLimitResult.reset || 60),
      });
    }

    // Get user's Canvas API key
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { canvasApiKey: true },
    });

    if (!user?.canvasApiKey) {
      return createErrorResponse(
        'Canvas API key not found. Please add it in Settings.',
        400,
      );
    }

    // Decrypt API key
    const canvasApiToken = decryptApiKey(user.canvasApiKey);

    // Sync courses
    const result = await syncUserCourses(session.user.id, canvasApiToken);

    if (!result.success) {
      return createErrorResponse(
        result.errors.join(', ') || 'Failed to sync courses',
        500,
      );
    }

    return createSuccessResponse({
      message: 'Courses synced successfully',
      coursesAdded: result.coursesAdded,
      coursesUpdated: result.coursesUpdated,
      materialsAdded: result.materialsAdded,
    });
  } catch (error) {
    console.error('Canvas sync error:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
