# Nokos Reseller

Web app reseller nomor virtual (OTP) memakai API nokos.co.id.
Stack: Next.js 14 (App Router), TypeScript, Prisma, PostgreSQL, NextAuth (credentials), Tailwind.

## Alur bisnis
- Saldo nokos.co.id adalah saldo global reseller, disimpan di server lewat `NOKOS_API_KEY`.
- Setiap user punya saldo sendiri di database (`User.balance`).
- Beli nomor: saldo user dipotong, lalu nomor dibeli di nokos. Kalau gagal di tahap database, nomor di-cancel.
- Top up: user bayar QRIS, saldo nokos bertambah, lalu saldo user di-credit.
- Refund: nomor di-cancel di nokos dulu, baru saldo user dikembalikan. Refund idempotent.

## Setup lokal

Prasyarat: Node.js 18.18+ dan PostgreSQL yang bisa diakses.

```bash
npm install
cp .env.example .env
# isi DATABASE_URL, NEXTAUTH_SECRET, NOKOS_API_KEY, MARKUP_PERCENT
npx prisma migrate dev --name init
npm run dev
```

Buat NEXTAUTH_SECRET dengan:
```bash
openssl rand -base64 32
```

Buka http://localhost:3000, daftar akun, lalu mulai top up.

## Environment variable

| Nama | Wajib | Keterangan |
|---|---|---|
| DATABASE_URL | ya | Connection string PostgreSQL |
| NEXTAUTH_URL | ya | URL aplikasi, contoh http://localhost:3000 |
| NEXTAUTH_SECRET | ya | Secret untuk JWT session |
| NOKOS_API_KEY | ya | API key nokos. Jangan pernah dikirim ke client |
| NOKOS_WEBHOOK_SECRET | tidak | Kalau diisi, signature webhook wajib cocok |
| MARKUP_PERCENT | tidak | Markup harga jual, default 40 |

## Deploy ke Vercel

1. Push repo ke GitHub, lalu import di Vercel.
2. Isi semua environment variable di Settings, sesuaikan NEXTAUTH_URL dengan domain produksi.
3. Jalankan migrasi ke database produksi dari laptop: `DATABASE_URL=... npx prisma migrate deploy`.
4. Daftarkan URL webhook `https://domain-kamu/api/webhooks/nokos` di dashboard nokos (jika tersedia).

## Struktur

- `src/lib/nokos.ts`: satu-satunya tempat yang memanggil API nokos. Memakai `server-only`.
- `src/lib/wallet.ts`: satu-satunya tempat yang mengubah saldo user. Selalu dipanggil di dalam `$transaction`.
- `src/lib/orders.ts`, `src/lib/deposits.ts`: logika refund dan settle deposit.
- `src/app/api/*`: proxy dan handler. Semua cek auth dan kepemilikan.
- `src/app/(dashboard)/*`: halaman yang butuh login.

## Keputusan desain penting

- Harga dihitung ulang di server saat membuat order. Harga dari frontend tidak dipercaya.
- Pembulatan harga ke atas (ceil) ke kelipatan 100, minimal Rp 500.
- Bonus deposit dari nokos belum di-credit otomatis ke saldo. Perlu keputusan bisnis.
- Status deposit selalu dicek ulang ke nokos (`checkDeposit`), tidak dipercaya dari payload webhook.
- Retry dengan `X-Idempotency-Key` yang sama tidak membuat pesanan atau deposit ganda.

## Hal yang perlu diverifikasi sebelum produksi

- Zona waktu `expires_at` dari nokos (diasumsikan WIB).
- Nama header signature webhook dan bentuk payload `deposit.paid`.
- Nama header idempotency untuk createDeposit (dokumentasi menyebut dua nama berbeda).
- Apakah nokos mengizinkan cancel untuk nomor yang sudah kedaluwarsa.

## Keamanan

- API key nokos yang pernah tertulis di `Quick Start.txt` harus di-regenerate. Anggap sudah bocor.
- Jangan commit file `.env`. Sudah masuk `.gitignore`.
