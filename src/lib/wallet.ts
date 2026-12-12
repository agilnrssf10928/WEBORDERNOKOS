import { Prisma, WalletTxType } from '@prisma/client';

// SEMUA perubahan saldo user WAJIB lewat fungsi ini, di dalam prisma.$transaction.
export type Tx = Prisma.TransactionClient;

export class InsufficientBalanceError extends Error {
  constructor() {
    super('Saldo tidak cukup');
    this.name = 'InsufficientBalanceError';
  }
}

interface LedgerRef {
  orderId?: string;
  depositId?: string;
  note?: string;
}

export async function debit(
  tx: Tx,
  userId: string,
  amount: number,
  type: WalletTxType,
  ref: LedgerRef = {},
) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error('Nominal debit tidak valid');
  }

  // Keputusan: cek dan kurangi dalam SATU statement bersyarat.
  // Dengan begitu dua request paralel tidak bisa sama-sama lolos cek saldo.
  const res = await tx.user.updateMany({
    where: { id: userId, balance: { gte: amount } },
    data: { balance: { decrement: amount } },
  });
  if (res.count === 0) throw new InsufficientBalanceError();

  const after = await tx.user.findUniqueOrThrow({
    where: { id: userId },
    select: { balance: true },
  });

  return tx.walletTransaction.create({
    data: {
      userId,
      type,
      amount: -amount,
      balanceBefore: after.balance + amount,
      balanceAfter: after.balance,
      orderId: ref.orderId,
      depositId: ref.depositId,
      note: ref.note,
    },
  });
}

export async function credit(
  tx: Tx,
  userId: string,
  amount: number,
  type: WalletTxType,
  ref: LedgerRef = {},
) {
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new Error('Nominal credit tidak valid');
  }

  const after = await tx.user.update({
    where: { id: userId },
    data: { balance: { increment: amount } },
    select: { balance: true },
  });

  return tx.walletTransaction.create({
    data: {
      userId,
      type,
      amount,
      balanceBefore: after.balance - amount,
      balanceAfter: after.balance,
      orderId: ref.orderId,
      depositId: ref.depositId,
      note: ref.note,
    },
  });
}
