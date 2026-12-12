'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { cardCls, ghostBtnCls, signedRupiah, rupiah } from '@/components/ui';
import type { Page, WalletTx } from '@/types/views';

const TYPE_LABEL: Record<WalletTx['type'], string> = {
  DEPOSIT: 'Top up',
  ORDER_DEBIT: 'Pembelian nomor',
  ORDER_REFUND: 'Refund',
  ADMIN_ADJUST: 'Penyesuaian admin',
};

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Page<WalletTx> | null>(null);

  useEffect(() => {
    api<Page<WalletTx>>(`/api/wallet?page=${page}&limit=20`)
      .then(setData)
      .catch((e) => toast.error((e as Error).message));
  }, [page]);

  const pages = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Mutasi Saldo</h1>

      <div className={cardCls}>
        {data?.items.length === 0 && <p className="text-sm text-zinc-500">Belum ada mutasi</p>}
        <ul className="divide-y divide-zinc-800">
          {data?.items.map((t) => (
            <li key={t.id} className="py-3 text-sm">
              <div className="flex justify-between">
                <span>{TYPE_LABEL[t.type]}</span>
                <span className={t.amount < 0 ? 'text-red-400' : 'text-emerald-400'}>{signedRupiah(t.amount)}</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500">
                <span>{new Date(t.createdAt).toLocaleString('id-ID')}</span>
                <span>{rupiah(t.balanceBefore)} → {rupiah(t.balanceAfter)}</span>
              </div>
              {t.note && <p className="text-xs text-zinc-500">{t.note}</p>}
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
