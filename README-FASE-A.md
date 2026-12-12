# FASE A — Foundation

File di zip ini:
- package.json
- prisma/schema.prisma
- .env.example
- src/types/nokos.ts
- src/lib/prisma.ts, nokos.ts, pricing.ts, wallet.ts, auth.ts, http.ts

Catatan:
- `http.ts` dan `auth.ts` dimasukkan karena `auth.ts` mengimpor `HttpError`.
- Belum ada route API dan halaman (FASE B dan C).
- Sebelum lanjut: regenerate API key nokos, jangan pakai key yang ada di Quick Start.txt.

Setup singkat:
  npm install
  cp .env.example .env   # isi nilainya
  npx prisma migrate dev --name init
