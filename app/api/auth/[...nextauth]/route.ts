/**
 * NextAuth.js API Route Handler
 *
 * This handles all authentication routes including:
 * - /api/auth/signin
 * - /api/auth/signout
 * - /api/auth/callback/*
 * - /api/auth/session
 */

import { handlers } from '@/lib/auth';

export const { GET, POST } = handlers;
