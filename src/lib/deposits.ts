import type { Deposit } from '@prisma/client';
import { prisma } from './prisma';
import { credit } from './wallet';
import { HttpError } from './http';

export async function getOwnedDeposit(id: string, userId: string): Promise<Deposit> {
  const dep = await prisma.deposit.findUnique({ where: { id } });
  if (!dep || dep.userId !== userId) {
    throw new HttpError(404, 'Deposit tidak ditemukan');
  }
  return dep;
}

export function toDepositView(d: Deposit) {
  return {
    id: d.id,
    status: d.status,
    amount: d.amount,
    payAmount: d.payAmount,
    bonusPercent: d.bonusPercent,
    bonusAmount: d.bonusAmount,
    qrisUrl: d.qrisUrl,
    expiresAt: d.expiresAt,
    paidAt: d.paidAt,
    createdAt: d.createdAt,
  };
}

/**
 * Tandai deposit PAID dan credit saldo user. Dipanggil dari polling & webhook.
 * Idempotent: kalau sudah PAID, dikembalikan apa adanya.
 * Pemanggil WAJIB sudah memverifikasi status 'paid' ke nokos (checkDeposit).
 */
export async function settleDepositPaid(transactionId: string): Promise<Deposit | null> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Deposit" WHERE "transactionId" = ${transactionId} FOR UPDATE`;

    const dep = await tx.deposit.findUnique({ where: { transactionId } });
    if (!dep) return null;
    if (dep.status !== 'PENDING') return dep;

    // Keputusan: yang di-credit = amount. Bonus (bonusAmount) TIDAK di-credit
    // secara otomatis. Lihat catatan.
    await credit(tx, dep.userId, dep.amount, 'DEPOSIT', { depositId: dep.id });

    return tx.deposit.update({
      where: { id: dep.id },
      data: { status: 'PAID', paidAt: new Date() },
    });
  });
}

export async function markDepositFinal(
  transactionId: string,
  status: 'EXPIRED' | 'FAILED',
): Promise<void> {
  await prisma.deposit.updateMany({
    where: { transactionId, status: 'PENDING' },
    data: { status },
  });
}
