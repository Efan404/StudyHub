/**
 * Canvas Webhook Handler
 *
 * POST /api/canvas/webhook
 * Handles real-time updates from Canvas LMS
 *
 * Canvas webhook events: https://canvas.instructure.com/doc/api/file.data_services.html
 */

import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { createErrorResponse, createSuccessResponse } from '@/lib/security';

/**
 * Verify webhook signature (if Canvas provides one)
 */
function verifyWebhookSignature(request: NextRequest, body: string): boolean {
  const signature = request.headers.get('x-canvas-signature');

  if (!signature || !process.env.CANVAS_WEBHOOK_SECRET) {
    // If no signature verification is configured, log warning and allow
    console.warn('Canvas webhook signature verification not configured');
    return true;
  }

  // Implement signature verification based on Canvas documentation
  // This is a placeholder - adjust based on actual Canvas webhook security
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', process.env.CANVAS_WEBHOOK_SECRET)
    .update(body)
    .digest('hex');

  return signature === expectedSignature;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();

    // Verify webhook signature
    if (!verifyWebhookSignature(req, body)) {
      return createErrorResponse('Invalid webhook signature', 401);
    }

    const payload = JSON.parse(body);
    const event = payload.event_name || payload.type;

    // Log webhook event
    const webhookLog = await prisma.webhookLog.create({
      data: {
        event,
        payload,
        processed: false,
      },
    });

    // Process webhook based on event type
    try {
      await processWebhookEvent(event, payload);

      // Mark as processed
      await prisma.webhookLog.update({
        where: { id: webhookLog.id },
        data: { processed: true },
      });

      return createSuccessResponse({ message: 'Webhook processed' });
    } catch (error) {
      // Log error
      await prisma.webhookLog.update({
        where: { id: webhookLog.id },
        data: {
          processed: true,
          error: error instanceof Error ? error.message : 'Unknown error',
        },
      });

      throw error;
    }
  } catch (error) {
    console.error('Webhook processing error:', error);
    return createErrorResponse('Failed to process webhook', 500);
  }
}

/**
 * Process different webhook event types
 */
async function processWebhookEvent(event: string, payload: unknown): Promise<void> {
  console.log(`Processing webhook event: ${event}`);

  switch (event) {
    case 'assignment_created':
    case 'assignment_updated':
      await handleAssignmentUpdate(payload);
      break;

    case 'submission_created':
    case 'submission_updated':
      await handleSubmissionUpdate(payload);
      break;

    case 'announcement_created':
    case 'announcement_updated':
      await handleAnnouncementUpdate(payload);
      break;

    case 'course_created':
    case 'course_updated':
      await handleCourseUpdate(payload);
      break;

    case 'enrollment_created':
      await handleEnrollmentCreated(payload);
      break;

    default:
      console.log(`Unhandled webhook event: ${event}`);
  }
}

/**
 * Handle assignment updates
 */
async function handleAssignmentUpdate(payload: {
  assignment_id?: number;
  course_id?: number;
  name?: string;
  description?: string;
  due_at?: string;
  html_url?: string;
}): Promise<void> {
  if (!payload.assignment_id || !payload.course_id) {
    console.error('Invalid assignment payload');
    return;
  }

  // Find course in our database
  const course = await prisma.course.findFirst({
    where: { canvasCourseId: String(payload.course_id) },
  });

  if (!course) {
    console.log(`Course ${payload.course_id} not found in database`);
    return;
  }

  // Upsert material
  await prisma.courseMaterial.upsert({
    where: {
      courseId_canvasId: {
        courseId: course.id,
        canvasId: String(payload.assignment_id),
      },
    },
    create: {
      courseId: course.id,
      canvasId: String(payload.assignment_id),
      title: payload.name || 'Untitled Assignment',
      type: 'ASSIGNMENT',
      description: payload.description,
      url: payload.html_url,
      dueDate: payload.due_at ? new Date(payload.due_at) : null,
      publishedAt: new Date(),
    },
    update: {
      title: payload.name || 'Untitled Assignment',
      description: payload.description,
      url: payload.html_url,
      dueDate: payload.due_at ? new Date(payload.due_at) : null,
    },
  });

  console.log(`Updated assignment ${payload.assignment_id} for course ${payload.course_id}`);
}

/**
 * Handle submission updates
 */
async function handleSubmissionUpdate(payload: unknown): Promise<void> {
  // Implement submission tracking if needed
  console.log('Submission update received:', payload);
}

/**
 * Handle announcement updates
 */
async function handleAnnouncementUpdate(payload: {
  announcement_id?: number;
  context_code?: string;
  title?: string;
  message?: string;
  posted_at?: string;
}): Promise<void> {
  if (!payload.announcement_id || !payload.context_code) {
    console.error('Invalid announcement payload');
    return;
  }

  // Extract course ID from context_code (e.g., "course_12345")
  const courseIdMatch = payload.context_code.match(/course_(\d+)/);
  if (!courseIdMatch) {
    console.error('Invalid context_code format');
    return;
  }

  const canvasCourseId = courseIdMatch[1];

  // Find course in our database
  const course = await prisma.course.findFirst({
    where: { canvasCourseId },
  });

  if (!course) {
    console.log(`Course ${canvasCourseId} not found in database`);
    return;
  }

  // Upsert announcement
  await prisma.courseMaterial.upsert({
    where: {
      courseId_canvasId: {
        courseId: course.id,
        canvasId: `announcement_${payload.announcement_id}`,
      },
    },
    create: {
      courseId: course.id,
      canvasId: `announcement_${payload.announcement_id}`,
      title: payload.title || 'Untitled Announcement',
      type: 'ANNOUNCEMENT',
      description: payload.message,
      publishedAt: payload.posted_at ? new Date(payload.posted_at) : new Date(),
    },
    update: {
      title: payload.title || 'Untitled Announcement',
      description: payload.message,
    },
  });

  console.log(`Updated announcement ${payload.announcement_id} for course ${canvasCourseId}`);
}

/**
 * Handle course updates
 */
async function handleCourseUpdate(payload: unknown): Promise<void> {
  console.log('Course update received:', payload);
  // Implement course update logic if needed
}

/**
 * Handle new enrollment
 */
async function handleEnrollmentCreated(payload: unknown): Promise<void> {
  console.log('New enrollment received:', payload);
  // Trigger automatic course sync for the user if needed
}
