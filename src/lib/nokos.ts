import 'server-only';
// Keputusan: modul ini HANYA boleh dipakai di server. 'server-only' akan
// melempar error build kalau tidak sengaja di-import dari komponen client.
import type {
  NokosCheckDepositData,
  NokosCountry,
  NokosDepositData,
  NokosEnvelope,
  NokosNumberData,
  NokosOperator,
  NokosPricesResponse,
  NokosService,
  NokosServer,
  NokosStatusData,
} from '@/types/nokos';

const BASE = 'https://nokos.co.id/api/';

// ASUMSI: expires_at dari nokos dalam zona WIB (UTC+7). Verifikasi dengan transaksi nyata.
const NOKOS_TZ = '+07:00';

export class NokosError extends Error {
  readonly httpStatus: number;
  readonly code?: string;

  constructor(httpStatus: number, message: string, code?: string) {
    super(message);
    this.name = 'NokosError';
    this.httpStatus = httpStatus;
    this.code = code;
  }
}

export function normalizeServer(v: string | null | undefined): NokosServer {
  // Default s2 (Server Plus) sesuai dokumentasi.
  return v === 's1' ? 's1' : 's2';
}

export function parseNokosDate(s: string): Date {
  return new Date(s.replace(' ', 'T') + NOKOS_TZ);
}

// Klasifikasi error nokos. Pencocokan lewat teks karena dokumentasi
// hanya menyebut nama kode, bukan field khusus.
export function nokosErrorKind(
  e: NokosError,
): 'NO_NUMBERS' | 'INSUFFICIENT_BALANCE' | 'OTHER' {
  const t = `${e.code ?? ''} ${e.message}`.toLowerCase();
  if (t.includes('no_numbers') || t.includes('stok')) return 'NO_NUMBERS';
  if (t.includes('insufficient') || t.includes('saldo')) return 'INSUFFICIENT_BALANCE';
  return 'OTHER';
}

type Method = 'GET' | 'POST';

interface CallOptions {
  method?: Method;
  params?: Record<string, string | number | undefined>;
  idempotencyKey?: string;
  /** Detik. Kalau diisi, respons di-cache oleh Next.js. */
  revalidate?: number;
}

async function call<T>(action: string, opts: CallOptions = {}): Promise<T> {
  const { method = 'GET', params = {}, idempotencyKey, revalidate } = opts;

  const apiKey = process.env.NOKOS_API_KEY;
  if (!apiKey) throw new Error('NOKOS_API_KEY belum di-set');

  const pairs = Object.entries(params).filter(
    (p): p is [string, string | number] => p[1] !== undefined,
  );

  const url = new URL(BASE);
  url.searchParams.set('action', action);

  const headers: Record<string, string> = {
    'X-API-Key': apiKey,
    Accept: 'application/json',
  };
  if (idempotencyKey) headers['X-Idempotency-Key'] = idempotencyKey;

  let body: string | undefined;
  if (method === 'GET') {
    for (const [k, v] of pairs) url.searchParams.set(k, String(v));
  } else {
    headers['Content-Type'] = 'application/x-www-form-urlencoded';
    body = new URLSearchParams(
      pairs.map(([k, v]): [string, string] => [k, String(v)]),
    ).toString();
  }

  const res = await fetch(url, {
    method,
    headers,
    body,
    ...(revalidate ? { next: { revalidate } } : { cache: 'no-store' as const }),
  });

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok || !json?.success) {
    const msg =
      typeof json?.error === 'string'
        ? json.error
        : 'Layanan nomor sedang tidak tersedia';
    throw new NokosError(res.status, msg, typeof json?.error === 'string' ? json.error : undefined);
  }

  return json as T;
}

export const nokos = {
  async getBalance(): Promise<number> {
    const r = await call<NokosEnvelope<{ balance: number }>>('getBalance');
    return r.data.balance;
  },

  async getServices(): Promise<NokosService[]> {
    const r = await call<NokosEnvelope<NokosService[]>>('getServices', {
      revalidate: 3600,
    });
    return r.data;
  },

  async getCountries(): Promise<NokosCountry[]> {
    const r = await call<NokosEnvelope<NokosCountry[]>>('getCountries', {
      revalidate: 3600,
    });
    return r.data;
  },

  getPrices(p: { service?: string; country?: number; server: NokosServer }) {
    return call<NokosPricesResponse>('getPrices', { params: { ...p } });
  },

  async getNumber(
    p: {
      service: string;
      country?: number;
      operator?: NokosOperator;
      server?: NokosServer;
    },
    idempotencyKey: string,
  ): Promise<NokosNumberData> {
    const r = await call<NokosEnvelope<NokosNumberData>>('getNumber', {
      method: 'POST',
      params: { ...p },
      idempotencyKey,
    });
    return r.data;
  },

  async getStatus(id: number): Promise<NokosStatusData> {
    const r = await call<NokosEnvelope<NokosStatusData>>('getStatus', {
      params: { id },
    });
    return r.data;
  },

  async setStatus(id: number, status: -1 | 3 | 6 | 8): Promise<void> {
    await call('setStatus', { method: 'POST', params: { id, status } });
  },

  async cancelActivation(id: number): Promise<void> {
    await call('cancelActivation', { method: 'POST', params: { id } });
  },

  async createDeposit(amount: number, idempotencyKey: string): Promise<NokosDepositData> {
    const r = await call<NokosEnvelope<NokosDepositData>>('createDeposit', {
      method: 'POST',
      params: { amount },
      idempotencyKey,
    });
    return r.data;
  },

  async checkDeposit(transactionId: string): Promise<NokosCheckDepositData> {
    const r = await call<NokosEnvelope<NokosCheckDepositData>>('checkDeposit', {
      params: { transaction_id: transactionId },
    });
    return r.data;
  },
};
