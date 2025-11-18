/**
 * Security Utilities
 *
 * Provides CSRF protection, input validation, and security headers
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

/**
 * Security headers to add to all responses
 */
export const securityHeaders = {
  'X-DNS-Prefetch-Control': 'on',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

/**
 * CSRF Token validation
 * NextAuth.js v5 handles CSRF automatically, but we can add extra validation
 */
export function validateCSRFToken(request: NextRequest): boolean {
  const csrfToken = request.headers.get('x-csrf-token');
  const sessionCookie = request.cookies.get('authjs.csrf-token');

  if (!csrfToken || !sessionCookie) {
    return false;
  }

  // Basic validation - in production, you might want more sophisticated checks
  return csrfToken.length > 0;
}

/**
 * Validate request origin
 */
export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');

  // Allow same-origin requests
  if (!origin || origin.includes(host || '')) {
    return true;
  }

  // Allow configured origins
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || [];
  return allowedOrigins.some((allowed) => origin.includes(allowed));
}

/**
 * Input validation schemas
 */
export const schemas = {
  email: z.string().email('Invalid email address').min(1),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100, 'Password too long')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/[0-9]/, 'Must contain number'),
  name: z.string().min(2, 'Name too short').max(100, 'Name too long'),
  url: z.string().url('Invalid URL').optional(),
  apiKey: z.string().min(10, 'API key too short').max(500, 'API key too long'),
};

/**
 * Sanitize HTML to prevent XSS
 */
export function sanitizeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Sanitize string input
 */
export function sanitizeString(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .replace(/data:text\/html/gi, '') // Remove data URLs
    .trim();
}

/**
 * Validate and sanitize object
 */
export function sanitizeObject<T extends Record<string, unknown>>(obj: T): T {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      sanitized[key] = sanitizeObject(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}

/**
 * Create error response with security headers
 */
export function createErrorResponse(
  message: string,
  status: number,
  headers?: Record<string, string>,
): NextResponse {
  const response = NextResponse.json({ error: message }, { status });

  // Add security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Add custom headers
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  return response;
}

/**
 * Create success response with security headers
 */
export function createSuccessResponse(
  data: unknown,
  status = 200,
  headers?: Record<string, string>,
): NextResponse {
  const response = NextResponse.json(data, { status });

  // Add security headers
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Add custom headers
  if (headers) {
    Object.entries(headers).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }

  return response;
}

/**
 * Encrypt sensitive data (simple implementation)
 * In production, use a proper encryption library like node-forge or crypto
 */
export function encryptApiKey(apiKey: string): string {
  if (!process.env.ENCRYPTION_KEY) {
    console.warn('ENCRYPTION_KEY not set. Storing API keys in plain text is insecure!');
    return apiKey;
  }

  // Simple XOR encryption (replace with proper encryption in production)
  const key = process.env.ENCRYPTION_KEY;
  let encrypted = '';

  for (let i = 0; i < apiKey.length; i++) {
    encrypted += String.fromCharCode(apiKey.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }

  return Buffer.from(encrypted).toString('base64');
}

/**
 * Decrypt sensitive data
 */
export function decryptApiKey(encryptedApiKey: string): string {
  if (!process.env.ENCRYPTION_KEY) {
    return encryptedApiKey;
  }

  try {
    const key = process.env.ENCRYPTION_KEY;
    const encrypted = Buffer.from(encryptedApiKey, 'base64').toString();
    let decrypted = '';

    for (let i = 0; i < encrypted.length; i++) {
      decrypted += String.fromCharCode(encrypted.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }

    return decrypted;
  } catch (error) {
    console.error('Failed to decrypt API key:', error);
    return encryptedApiKey;
  }
}
