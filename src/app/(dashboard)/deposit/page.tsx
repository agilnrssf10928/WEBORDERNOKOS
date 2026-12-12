'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { btnCls, cardCls, ghostBtnCls, inputCls, rupiah, statusLabel } from '@/components/ui';
import type { DepositView, Page } from '@/types/views';

const QUICK = [20000, 50000, 100000];

export default function DepositPage() {
  const router = useRouter();
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<DepositView[]>([]);

  useEffect(() => {
    api<Page<DepositView>>('/api/deposits?limit=10').then((r) => setList(r.items)).catch(() => {});
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api<DepositView>('/api/deposits', {
        method: 'POST',
        headers: { 'X-Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({ amount: Number(amount) }),
      });
      router.push(`/deposit/${d.id}`);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Top Up Saldo</h1>

      <form onSubmit={submit} className={cardCls + ' space-y-3'}>
        <input
          inputMode="numeric"
          placeholder="Nominal (min Rp 10.000)"
          className={inputCls}
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
        />
        <div className="flex gap-2">
          {QUICK.map((q) => (
            <button type="button" key={q} className={ghostBtnCls} onClick={() => setAmount(String(q))}>
              {rupiah(q)}
            </button>
          ))}
        </div>
        <button type="submit" className={btnCls + ' w-full'} disabled={busy || !amount}>
          {busy ? 'Membuat QRIS...' : 'Bayar dengan QRIS'}
        </button>
      </form>

      <div className={cardCls}>
        <p className="mb-2 font-medium">Riwayat deposit</p>
        {list.length === 0 && <p className="text-sm text-zinc-500">Belum ada deposit</p>}
        <ul className="divide-y divide-zinc-800">
          {list.map((d) => (
            <li key={d.id}>
              <Link href={`/deposit/${d.id}`} className="flex justify-between py-2 text-sm hover:text-emerald-400">
                <span>{rupiah(d.amount)}</span>
                <span className="text-zinc-400">{statusLabel(d.status)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
