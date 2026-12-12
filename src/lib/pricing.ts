const MIN_HARGA = 500;

export function getMarkupPercent(): number {
  const raw = Number(process.env.MARKUP_PERCENT);
  return Number.isFinite(raw) && raw >= 0 ? raw : 40;
}

// Keputusan: pembulatan dilakukan KE ATAS ke kelipatan 100 (Math.ceil),
// bukan ke terdekat. Alasannya: pembulatan ke bawah bisa memakan margin
// sedikit demi sedikit di setiap transaksi.
export function hitungHargaJual(
  costUsd: number,
  usdIdrRate: number,
  markupPercent: number = getMarkupPercent(),
): number {
  const raw = costUsd * usdIdrRate * (1 + markupPercent / 100);
  return Math.max(MIN_HARGA, Math.ceil(raw / 100) * 100);
}
