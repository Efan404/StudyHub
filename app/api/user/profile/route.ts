/**
 * User Profile API Route
 *
 * GET /api/user/profile - Get current user profile
 * PATCH /api/user/profile - Update user profile
 */

import { NextRequest } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { createErrorResponse, createSuccessResponse, encryptApiKey } from '@/lib/security';
import { z } from 'zod';

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  major: z.string().max(100).optional(),
  year: z.number().int().min(1).max(10).optional(),
  bio: z.string().max(500).optional(),
  githubUsername: z.string().max(100).optional(),
  linkedinUrl: z.string().url().optional(),
  lookingForTeam: z.boolean().optional(),
  preferredTeamSize: z.number().int().min(1).max(10).optional(),
  techStack: z.array(z.string()).optional(),
  canvasApiKey: z.string().optional(),
  openaiApiKey: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return createErrorResponse('Unauthorized', 401);
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        major: true,
        year: true,
        bio: true,
        githubUsername: true,
        linkedinUrl: true,
        lookingForTeam: true,
        preferredTeamSize: true,
        techStack: true,
        isCityUEmail: true,
        cityuVerifiedAt: true,
        emailVerified: true,
        createdAt: true,
        // Don't return API keys in GET requests for security
      },
    });

    if (!user) {
      return createErrorResponse('User not found', 404);
    }

    return createSuccessResponse(user);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return createErrorResponse('Internal server error', 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return createErrorResponse('Unauthorized', 401);
    }

    const body = await req.json();

    // Validate input
    const validatedData = updateProfileSchema.parse(body);

    // Prepare update data
    const updateData: {
      name?: string;
      major?: string;
      year?: number;
      bio?: string;
      githubUsername?: string;
      linkedinUrl?: string;
      lookingForTeam?: boolean;
      preferredTeamSize?: number;
      techStack?: string[];
      canvasApiKey?: string;
      openaiApiKey?: string;
    } = {};

    // Copy non-API key fields
    if (validatedData.name) updateData.name = validatedData.name;
    if (validatedData.major) updateData.major = validatedData.major;
    if (validatedData.year) updateData.year = validatedData.year;
    if (validatedData.bio !== undefined) updateData.bio = validatedData.bio;
    if (validatedData.githubUsername) updateData.githubUsername = validatedData.githubUsername;
    if (validatedData.linkedinUrl) updateData.linkedinUrl = validatedData.linkedinUrl;
    if (validatedData.lookingForTeam !== undefined)
      updateData.lookingForTeam = validatedData.lookingForTeam;
    if (validatedData.preferredTeamSize) updateData.preferredTeamSize = validatedData.preferredTeamSize;
    if (validatedData.techStack) updateData.techStack = validatedData.techStack;

    // Encrypt API keys if provided
    if (validatedData.canvasApiKey) {
      updateData.canvasApiKey = encryptApiKey(validatedData.canvasApiKey);
    }
    if (validatedData.openaiApiKey) {
      updateData.openaiApiKey = encryptApiKey(validatedData.openaiApiKey);
    }

    // Update user
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        major: true,
        year: true,
        bio: true,
        githubUsername: true,
        linkedinUrl: true,
        lookingForTeam: true,
        preferredTeamSize: true,
        techStack: true,
        isCityUEmail: true,
      },
    });

    return createSuccessResponse(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return createErrorResponse(error.errors[0].message, 400);
    }

    console.error('Error updating user profile:', error);
    return createErrorResponse('Internal server error', 500);
  }
}
