import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma, isUniqueViolation } from '@/lib/prisma';
import { HttpError, handleError, jsonOk } from '@/lib/http';

const schema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(100),
});

export async function POST(req: Request) {
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      throw new HttpError(400, 'Data tidak valid. Pastikan email benar dan password minimal 8 karakter');
    }
    const { name, email, password } = parsed.data;

    const exists = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (exists) throw new HttpError(409, 'Email sudah terdaftar');

    // bcrypt cost 12: cukup berat untuk menyulitkan brute force, masih wajar untuk login.
    const passwordHash = await bcrypt.hash(password, 12);

    try {
      const user = await prisma.user.create({
        data: { email, name: name ?? null, passwordHash },
        select: { id: true, email: true },
      });
      return jsonOk(user, 201);
    } catch (e) {
      // Menangani race: dua request register dengan email sama.
      if (isUniqueViolation(e)) throw new HttpError(409, 'Email sudah terdaftar');
      throw e;
    }
  } catch (e) {
    return handleError(e, 'auth/register');
  }
}
