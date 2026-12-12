import { Prisma, PrismaClient } from '@prisma/client';

// Singleton: mencegah membuka terlalu banyak koneksi saat hot-reload di dev.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ log: ['error'] });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Helper: deteksi pelanggaran unique (P2002), dipakai untuk idempotency.
export function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002';
}
