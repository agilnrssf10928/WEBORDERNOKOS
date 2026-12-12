# FASE B — Backend routes

Tambahan dari FASE A:
- src/lib/orders.ts (getOwnedOrder, toOrderView, refundOrder)
- src/lib/deposits.ts (getOwnedDeposit, toDepositView, settleDepositPaid, markDepositFinal)
- src/app/api/auth/[...nextauth]/route.ts
- src/app/api/auth/register/route.ts
- src/app/api/nokos/services, countries, prices
- src/app/api/orders/route.ts
- src/app/api/orders/[id]/status, cancel, finish
- src/app/api/deposits/route.ts
- src/app/api/deposits/[id]/status
- src/app/api/webhooks/nokos

Perbaikan kecil dibanding balasan sebelumnya:
- Import yang tidak terpakai (Prisma, toOrderView di orders/route.ts) dihapus.

Belum dicoba: jalankan `npm run build` untuk memastikan tidak ada error tipe.
