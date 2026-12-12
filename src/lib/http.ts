import { NextResponse } from 'next/server';
import { NokosError, nokosErrorKind } from '@/lib/nokos';

// Error yang aman ditampilkan ke user (pesan sudah Bahasa Indonesia).
export class HttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function jsonErr(message: string, status: number) {
  return NextResponse.json({ success: false, error: message }, { status });
}

// Detail error nokos tidak pernah dikirim ke client. Hanya dicatat di server.
export function handleError(e: unknown, context: string) {
  if (e instanceof HttpError) return jsonErr(e.message, e.status);

  if (e instanceof NokosError) {
    console.error(`[${context}] nokos ${e.httpStatus}: ${e.message}`);
    if (e.httpStatus === 429) {
      return jsonErr('Terlalu banyak permintaan, coba lagi sebentar', 429);
    }
    if (nokosErrorKind(e) === 'NO_NUMBERS') {
      return jsonErr('Stok habis untuk layanan ini', 400);
    }
    return jsonErr('Layanan nomor sedang bermasalah, coba lagi', 502);
  }

  console.error(`[${context}]`, e);
  return jsonErr('Terjadi kesalahan di server', 500);
}
