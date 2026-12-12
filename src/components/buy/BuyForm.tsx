'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { btnCls, cardCls, ghostBtnCls, inputCls, rupiah } from '@/components/ui';
import type { Me, PriceRow } from '@/types/views';

interface Svc { code: string; name: string }
interface Ctry { id: number; name: string; prefix: string }

export function BuyForm() {
  const router = useRouter();
  const [services, setServices] = useState<Svc[]>([]);
  const [countries, setCountries] = useState<Ctry[]>([]);
  const [service, setService] = useState('wa');
  const [country, setCountry] = useState(6);
  const [server, setServer] = useState<'s1' | 's2'>('s2');
  const [operator, setOperator] = useState('');
  const [row, setRow] = useState<PriceRow | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Svc[]>('/api/nokos/services').then(setServices).catch((e) => toast.error((e as Error).message));
    api<Ctry[]>('/api/nokos/countries').then(setCountries).catch(() => {});
    api<Me>('/api/me').then(setMe).catch(() => {});
  }, []);

  // Harga & stok selalu diambil ulang dari server saat pilihan berubah.
  useEffect(() => {
    let cancelled = false;
    setLoadingPrice(true);
    api<PriceRow[]>(`/api/nokos/prices?service=${service}&country=${country}&server=${server}`)
      .then((rows) => {
        if (!cancelled) setRow(rows.find((r) => r.service === service) ?? null);
      })
      .catch(() => !cancelled && setRow(null))
      .finally(() => !cancelled && setLoadingPrice(false));
    return () => {
      cancelled = true;
    };
  }, [service, country, server]);

  async function beli() {
    if (!row) return;
    setBusy(true);
    try {
      const res = await api<{ orderId: string }>('/api/orders', {
        method: 'POST',
        // Satu idempotency key per klik. Retry dari klik yang sama tidak membeli dua kali.
        headers: { 'X-Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify({ service, country, server, operator: operator || undefined }),
      });
      router.push(`/orders/${res.orderId}`);
    } catch (e) {
      toast.error((e as Error).message);
      setBusy(false);
      setConfirm(false);
    }
  }

  const canBuy = !!row && row.stok > 0 && !loadingPrice;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Beli Nomor</h1>

      <div className={cardCls + ' space-y-3'}>
        <label className="block text-sm">
          <span className="text-zinc-400">Layanan</span>
          <select className={inputCls} value={service} onChange={(e) => setService(e.target.value)}>
            {services.map((s) => (
              <option key={s.code} value={s.code}>{s.name}</option>
            ))}
          </select>
        </label>

        <label className="block text-sm">
          <span className="text-zinc-400">Negara</span>
          <select className={inputCls} value={country} onChange={(e) => setCountry(Number(e.target.value))}>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.prefix})</option>
            ))}
          </select>
        </label>

        <div className="block text-sm">
          <span className="text-zinc-400">Server</span>
          <div className="mt-1 flex gap-2">
            <button type="button" onClick={() => setServer('s2')} className={server === 's2' ? btnCls : ghostBtnCls}>
              Plus (default)
            </button>
            <button type="button" onClick={() => setServer('s1')} className={server === 's1' ? btnCls : ghostBtnCls}>
              Express
            </button>
          </div>
        </div>

        <label className="block text-sm">
          <span className="text-zinc-400">Operator (opsional)</span>
          <select className={inputCls} value={operator} onChange={(e) => setOperator(e.target.value)}>
            <option value="">Apa saja</option>
            <option value="telkomsel">Telkomsel</option>
            <option value="indosat">Indosat</option>
            <option value="xl">XL</option>
          </select>
        </label>
      </div>

      <div className={cardCls}>
        {loadingPrice && <p className="text-sm text-zinc-400">Memuat harga...</p>}
        {!loadingPrice && !row && <p className="text-sm text-zinc-400">Layanan ini tidak tersedia di pilihan ini</p>}
        {!loadingPrice && row && (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-400">Harga</p>
              <p className="text-2xl font-bold">{rupiah(row.hargaJual)}</p>
              <p className="text-xs text-zinc-500">Stok: {row.stok}</p>
            </div>
            <button className={btnCls} disabled={!canBuy} onClick={() => setConfirm(true)}>
              {row.stok > 0 ? 'Beli' : 'Stok habis'}
            </button>
          </div>
        )}
      </div>

      {confirm && row && me && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-lg font-semibold">Konfirmasi pembelian</h2>
            <div className="text-sm space-y-1">
              <p>Harga: <b>{rupiah(row.hargaJual)}</b></p>
              <p>Saldo sekarang: {rupiah(me.balance)}</p>
              <p>Saldo setelah beli: {rupiah(me.balance - row.hargaJual)}</p>
            </div>
            <div className="flex gap-2">
              <button className={ghostBtnCls + ' flex-1'} onClick={() => setConfirm(false)} disabled={busy}>
                Batal
              </button>
              <button className={btnCls + ' flex-1'} onClick={beli} disabled={busy}>
                {busy ? 'Memproses...' : 'Ya, beli'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
