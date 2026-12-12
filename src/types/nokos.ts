// Tipe respons dari nokos.co.id. Field mengikuti dokumentasi (snake_case dipertahankan).

export type NokosServer = 's1' | 's2';
export type NokosOperator = 'telkomsel' | 'indosat' | 'xl' | 'any';

export interface NokosEnvelope<T> {
  success: true;
  data: T;
}

export interface NokosPriceEntry {
  cost: number; // USD, sudah termasuk markup provider, belum dikonversi
  count: number; // stok
}

export interface NokosPricesResponse {
  success: true;
  prices: Record<string, Record<string, NokosPriceEntry>>; // country -> service -> entry
  markup: number;
  usd_idr_rate: number;
}

export interface NokosService {
  code: string;
  name: string;
}

export interface NokosCountry {
  id: number;
  name: string;
  prefix: string;
}

export interface NokosNumberData {
  activation_id: number;
  phone: string;
  price: number;
  expires_at: string; // "YYYY-MM-DD HH:mm:ss"
}

export interface NokosStatusData {
  status: string; // STATUS_WAIT_CODE | STATUS_OK | STATUS_CANCEL ...
  code?: string;
  sms?: string;
}

export interface NokosDepositData {
  transaction_id: string;
  qris_url: string;
  amount: number;
  pay_amount: number;
  expires_at: string;
  bonus_percent: number;
  bonus_amount: number;
}

export interface NokosCheckDepositData {
  transaction_id: string;
  amount: number;
  pay_amount: number;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  expires_at: string;
  paid_at: string | null;
  created_at: string;
}
