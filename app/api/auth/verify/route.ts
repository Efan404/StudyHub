/**
 * Email Verification API Route
 *
 * POST /api/auth/verify
 * Verifies a user's email address using a verification token
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { isCityUEmail } from '@/lib/auth-utils';

const verifySchema = z.object({
  token: z.string().min(1, 'Token is required'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate input
    const { token } = verifySchema.parse(body);

    // Find verification token
    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 400 });
    }

    // Check if token has expired
    if (verificationToken.expires < new Date()) {
      // Delete expired token
      await prisma.verificationToken.delete({
        where: { token },
      });

      return NextResponse.json({ error: 'Token has expired' }, { status: 400 });
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: verificationToken.identifier },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update user's email verification status
    const updateData: {
      emailVerified: Date;
      cityuVerifiedAt?: Date;
    } = {
      emailVerified: new Date(),
    };

    // If it's a CityU email, also mark cityuVerifiedAt
    if (isCityUEmail(user.email)) {
      updateData.cityuVerifiedAt = new Date();
    }

    await prisma.user.update({
      where: { id: user.id },
      data: updateData,
    });

    // Delete used token
    await prisma.verificationToken.delete({
      where: { token },
    });

    return NextResponse.json(
      {
        message: 'Email verified successfully',
        isCityUEmail: isCityUEmail(user.email),
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }

    console.error('Verification error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * GET /api/auth/verify?token=xxx
 * Handles verification from email link
 */
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const token = searchParams.get('token');

  if (!token) {
    return NextResponse.redirect(new URL('/auth/error?error=MissingToken', req.url));
  }

  try {
    // Reuse POST logic
    const response = await POST(
      new NextRequest(req.url, {
        method: 'POST',
        body: JSON.stringify({ token }),
      }),
    );

    if (response.status === 200) {
      return NextResponse.redirect(new URL('/auth/verified', req.url));
    } else {
      return NextResponse.redirect(new URL('/auth/error?error=InvalidToken', req.url));
    }
  } catch (error) {
    console.error('GET verification error:', error);
    return NextResponse.redirect(new URL('/auth/error?error=VerificationFailed', req.url));
  }
}
