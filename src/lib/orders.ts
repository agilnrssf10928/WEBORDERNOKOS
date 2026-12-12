import type { Order } from '@prisma/client';
import { prisma } from './prisma';
import { nokos } from './nokos';
import { credit } from './wallet';
import { HttpError } from './http';

export async function getOwnedOrder(id: string, userId: string): Promise<Order> {
  const order = await prisma.order.findUnique({ where: { id } });
  // 404 juga untuk order milik user lain, supaya ID tidak bisa ditebak.
  if (!order || order.userId !== userId) {
    throw new HttpError(404, 'Pesanan tidak ditemukan');
  }
  return order;
}

// View yang aman dikirim ke client. costUsd dan activationId sengaja disembunyikan.
export function toOrderView(o: Order) {
  return {
    id: o.id,
    status: o.status,
    phone: o.phone,
    service: o.service,
    serviceName: o.serviceName,
    country: o.country,
    countryName: o.countryName,
    server: o.server,
    operator: o.operator,
    priceCharged: o.priceCharged,
    otp: o.otp,
    sms: o.sms,
    expiresAt: o.expiresAt,
    finishedAt: o.finishedAt,
    createdAt: o.createdAt,
  };
}

/**
 * Refund pesanan. Dipakai oleh cancel manual dan oleh polling status (expired/cancel dari nokos).
 * - Idempotent: order yang sudah REFUNDED dikembalikan apa adanya.
 * - Baris order dikunci (FOR UPDATE) supaya poll dan cancel tidak refund dua kali.
 * - cancelActivation dipanggil DULU. Kalau gagal, error dilempar dan saldo TIDAK di-credit.
 */
export async function refundOrder(orderId: string): Promise<Order> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${orderId} FOR UPDATE`;

    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new HttpError(404, 'Pesanan tidak ditemukan');
    if (order.status === 'REFUNDED') return order;
    if (order.status === 'OK') {
      throw new HttpError(400, 'OTP sudah masuk, tidak bisa cancel');
    }

    await nokos.cancelActivation(order.activationId);

    await credit(tx, order.userId, order.priceCharged, 'ORDER_REFUND', {
      orderId: order.id,
    });

    return tx.order.update({
      where: { id: order.id },
      data: { status: 'REFUNDED', finishedAt: new Date() },
    });
  });
}
