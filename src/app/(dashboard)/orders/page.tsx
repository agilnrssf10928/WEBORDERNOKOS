'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { cardCls, ghostBtnCls, inputCls, rupiah, statusLabel } from '@/components/ui';
import type { OrderView, Page } from '@/types/views';

const STATUSES = ['ALL', 'PENDING', 'OK', 'CANCELLED', 'EXPIRED', 'REFUNDED'];

export default function OrdersPage() {
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page<OrderView> | null>(null);

  useEffect(() => {
    const q = new URLSearchParams({ page: String(page), limit: '20' });
    if (status !== 'ALL') q.set('status', status);
    api<Page<OrderView>>(`/api/orders?${q}`)
      .then(setData)
      .catch((e) => toast.error((e as Error).message));
  }, [status, page]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Riwayat Pesanan</h1>
        <select
          className={inputCls + ' w-auto'}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s === 'ALL' ? 'Semua' : statusLabel(s)}</option>
          ))}
        </select>
      </div>

      <div className={cardCls}>
        {data?.items.length === 0 && <p className="text-sm text-zinc-500">Tidak ada pesanan</p>}
        <ul className="divide-y divide-zinc-800">
          {data?.items.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="flex justify-between py-3 text-sm hover:text-emerald-400">
                <span>
                  {o.serviceName ?? o.service} · {o.phone}
                  <span className="block text-xs text-zinc-500">{new Date(o.createdAt).toLocaleString('id-ID')}</span>
                </span>
                <span className="text-right">
                  {statusLabel(o.status)}
                  <span className="block text-xs text-zinc-500">{rupiah(o.priceCharged)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center justify-between text-sm">
        <button className={ghostBtnCls} disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
        <span className="text-zinc-400">Halaman {page} / {pages}</span>
        <button className={ghostBtnCls} disabled={page >= pages} onClick={() => setPage(page + 1)}>Berikutnya</button>
      </div>
    </div>
  );
}
