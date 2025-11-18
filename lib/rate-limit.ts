/**
 * Rate Limiting using Upstash Redis
 *
 * Provides rate limiting functionality for API endpoints to prevent abuse
 */

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Check if Redis is configured
const isRedisConfigured =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;

// Create Redis client
const redis = isRedisConfigured
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

/**
 * Rate limiters for different use cases
 */

// General API rate limiter: 100 requests per minute
export const apiLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(100, '1 m'),
      analytics: true,
      prefix: '@studyhub/ratelimit',
    })
  : null;

// Authentication rate limiter: 5 requests per minute (stricter for login/signup)
export const authLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, '1 m'),
      analytics: true,
      prefix: '@studyhub/auth',
    })
  : null;

// Canvas API sync limiter: 10 requests per minute
export const canvasLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(10, '1 m'),
      analytics: true,
      prefix: '@studyhub/canvas',
    })
  : null;

// AI feature limiter: 20 requests per hour
export const aiLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(20, '1 h'),
      analytics: true,
      prefix: '@studyhub/ai',
    })
  : null;

/**
 * Helper function to check rate limit
 * Returns true if rate limit is exceeded
 */
export async function checkRateLimit(
  identifier: string,
  limiter: Ratelimit | null,
): Promise<{ success: boolean; limit?: number; remaining?: number; reset?: number }> {
  // If rate limiting is not configured, allow all requests
  if (!limiter) {
    console.warn('Rate limiting is disabled. Configure UPSTASH_REDIS_REST_URL to enable.');
    return { success: true };
  }

  const { success, limit, remaining, reset } = await limiter.limit(identifier);

  return {
    success,
    limit,
    remaining,
    reset,
  };
}

/**
 * Get rate limit identifier from request
 * Uses IP address or user ID as identifier
 */
export function getRateLimitIdentifier(
  request: Request,
  userId?: string,
): string {
  if (userId) {
    return `user:${userId}`;
  }

  // Try to get IP from various headers (for deployment platforms)
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'anonymous';

  return `ip:${ip}`;
}
