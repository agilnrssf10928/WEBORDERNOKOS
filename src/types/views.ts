// Bentuk data yang dikirim API ke client. Tanggal berbentuk string (JSON).
export type OrderStatus = 'PENDING' | 'OK' | 'CANCELLED' | 'EXPIRED' | 'REFUNDED';

export interface OrderView {
  id: string;
  status: OrderStatus;
  phone: string;
  service: string;
  serviceName: string | null;
  country: number;
  countryName: string | null;
  server: string;
  operator: string | null;
  priceCharged: number;
  otp: string | null;
  sms: string | null;
  expiresAt: string;
  finishedAt: string | null;
  createdAt: string;
}

export interface DepositView {
  id: string;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';
  amount: number;
  payAmount: number;
  bonusPercent: number | null;
  bonusAmount: number | null;
  qrisUrl: string;
  expiresAt: string;
  paidAt: string | null;
  createdAt: string;
}

export interface PriceRow {
  service: string;
  country: number;
  server: string;
  costUsd: number;
  usdIdrRate: number;
  hargaJual: number;
  stok: number;
}

export interface Me {
  name: string | null;
  email: string;
  balance: number;
  stats: { total: number; ok: number; spent: number };
}

export interface WalletTx {
  id: string;
  type: 'DEPOSIT' | 'ORDER_DEBIT' | 'ORDER_REFUND' | 'ADMIN_ADJUST';
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  note: string | null;
  createdAt: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
}
