/**
 * Authentication Utilities
 *
 * Helper functions for password hashing, email verification, and CityU email validation
 */

import bcrypt from 'bcryptjs';
import { createTransport } from 'nodemailer';

const SALT_ROUNDS = 10;
const CITYU_EMAIL_DOMAIN = '@cityu.edu.hk';

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Compare a password with a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Check if an email is a CityU email
 */
export function isCityUEmail(email: string): boolean {
  return email.toLowerCase().endsWith(CITYU_EMAIL_DOMAIN);
}

/**
 * Send verification email
 */
export async function sendVerificationEmail(email: string, token: string): Promise<void> {
  // Skip sending emails if RESEND_API_KEY is not configured
  if (!process.env.RESEND_API_KEY) {
    console.log('Email verification disabled: RESEND_API_KEY not configured');
    console.log(`Verification token for ${email}: ${token}`);
    return;
  }

  const verificationUrl = `${process.env.NEXTAUTH_URL}/auth/verify?token=${token}`;

  const transporter = createTransport({
    host: 'smtp.resend.com',
    port: 465,
    secure: true,
    auth: {
      user: 'resend',
      pass: process.env.RESEND_API_KEY,
    },
  });

  await transporter.sendMail({
    from: process.env.FROM_EMAIL || 'noreply@studyhub.app',
    to: email,
    subject: 'Verify your StudyHub email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to StudyHub!</h2>
        <p>Please verify your email address by clicking the link below:</p>
        <a href="${verificationUrl}" style="display: inline-block; padding: 12px 24px; background-color: #0070f3; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
          Verify Email
        </a>
        <p>Or copy and paste this link into your browser:</p>
        <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
        <p style="color: #999; font-size: 12px; margin-top: 30px;">
          This link will expire in 24 hours. If you didn't create an account, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}

/**
 * Generate a random verification token
 */
export function generateVerificationToken(): string {
  return Array.from({ length: 32 }, () => Math.random().toString(36)[2])
    .join('')
    .substring(0, 32);
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}
