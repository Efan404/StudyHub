/**
 * Database Utilities and Helpers
 *
 * Re-export Prisma client and provide utility functions
 */

export { prisma as db } from './prisma';
export { PrismaClient } from '@prisma/client';
export type * from '@prisma/client';
