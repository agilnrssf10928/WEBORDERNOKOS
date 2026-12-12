// Kelas Tailwind bersama dan helper format. Dipakai di banyak komponen supaya tampilan konsisten.
export const inputCls =
  'w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500';
export const btnCls =
  'rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50';
export const ghostBtnCls =
  'rounded-lg border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800 disabled:opacity-50';
export const cardCls = 'rounded-xl border border-zinc-800 bg-zinc-900 p-4';

export function rupiah(n: number): string {
  return 'Rp ' + n.toLocaleString('id-ID');
}

export function signedRupiah(n: number): string {
  return (n < 0 ? '-' : '+') + rupiah(Math.abs(n));
}

const LABEL: Record<string, string> = {
  PENDING: 'Menunggu',
  OK: 'OTP masuk',
  CANCELLED: 'Dibatalkan',
  EXPIRED: 'Kedaluwarsa',
  REFUNDED: 'Dikembalikan',
  PAID: 'Dibayar',
  FAILED: 'Gagal',
};

export function statusLabel(s: string): string {
  return LABEL[s] ?? s;
}
