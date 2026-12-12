# FASE C — Frontend

Halaman dan komponen sesuai daftar FASE C, plus file pendukung:
- tsconfig.json, tailwind.config.ts, postcss.config.js, src/app/globals.css
- src/lib/api.ts (helper fetch untuk client)
- src/types/views.ts (tipe data untuk client)
- src/components/ui.tsx (kelas Tailwind dan format rupiah)
- src/components/providers.tsx (SessionProvider + Toaster)
- src/components/layout/Nav.tsx (sidebar desktop, bottom nav mobile)

Endpoint tambahan yang dibutuhkan frontend (tidak ada di FASE B):
- GET /api/me (saldo + statistik)
- GET /api/wallet (mutasi saldo, paginated)
- GET /api/orders (list, ditambahkan ke route POST yang sudah ada)
- GET /api/deposits (list, ditambahkan ke route POST yang sudah ada)

Penyederhanaan yang sengaja dibuat:
- Konfirmasi batal pesanan memakai window.confirm, bukan modal.
- Konfirmasi beli memakai modal sederhana.
- Komponen StatsGrid dan SaldoCard tetap terpisah, tapi tanpa shadcn/ui.
- Saldo belum tampil di header, hanya di dashboard dan modal beli.

Setup:
  npm install
  cp .env.example .env
  npx prisma migrate dev --name init
  npm run dev
