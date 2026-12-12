# Checklist proyek

## Keamanan (wajib sebelum produksi)
- [ ] API key nokos lama sudah di-regenerate
- [ ] `.env` tidak masuk git
- [ ] NEXTAUTH_SECRET dibuat dengan openssl, bukan contoh di .env.example
- [ ] NOKOS_WEBHOOK_SECRET diisi, dan signature webhook sudah diuji

## Verifikasi ke API nokos
- [ ] Format expires_at dan zona waktunya sudah dicek dengan satu transaksi nyata
- [ ] Nama header idempotency untuk getNumber dan createDeposit sudah dicek
- [ ] Bentuk payload webhook deposit.paid sudah dicek
- [ ] Status cancel untuk nomor kedaluwarsa sudah diuji

## Build dan jalan
- [ ] `npm install` berhasil
- [ ] `npx prisma migrate dev --name init` berhasil
- [ ] `npm run build` berhasil tanpa error tipe
- [ ] `npm run dev` jalan, daftar dan login berhasil

## Alur uji manual
- [ ] Top up Rp 10.000 dan saldo bertambah setelah bayar
- [ ] Beli nomor, OTP masuk, lalu tombol Selesai bekerja
- [ ] Batalkan pesanan sebelum OTP masuk, saldo kembali
- [ ] Pesanan kedaluwarsa, refund otomatis
- [ ] Dua klik beli cepat tidak menghasilkan dua pesanan
- [ ] Riwayat dan mutasi saldo sesuai

## Keputusan bisnis yang belum final
- [ ] Pembulatan harga: ceil atau nearest (lihat lib/pricing.ts)
- [ ] Bonus deposit: di-credit atau tidak
