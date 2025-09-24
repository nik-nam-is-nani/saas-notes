import { PrismaClient } from '@prisma/client';
import { mockDb } from './mock-db';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Use mock database in production (Vercel) due to serverless limitations
// In a real production app, you'd use a proper cloud database like PostgreSQL, MySQL, or PlanetScale
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';

export const prisma = isProduction 
  ? (mockDb as any) // Cast to match PrismaClient interface
  : (globalForPrisma.prisma ?? new PrismaClient());

if (!isProduction && !globalForPrisma.prisma) {
  globalForPrisma.prisma = prisma as PrismaClient;
}
