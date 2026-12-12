'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { btnCls, cardCls, ghostBtnCls, rupiah, statusLabel } from '@/components/ui';
import type { OrderView } from '@/types/views';
import { Countdown } from './Countdown';
import { OtpCard } from './OtpCard';

// Polling tiap 4 detik. Berhenti saat status final. Pause saat tab tidak terlihat.
export function OrderPoller({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<OrderView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const done = useRef(false);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;

    const stop = () => {
      if (timer) clearInterval(timer);
      timer = undefined;
    };

    const tick = async () => {
      if (done.current) return;
      try {
        const o = await api<OrderView>(`/api/orders/${orderId}/status`);
        setOrder(o);
        setError(null);
        if (o.status !== 'PENDING') {
          done.current = true;
          stop();
        }
      } catch (e) {
        setError((e as Error).message);
      }
    };

    const start = () => {
      if (!timer && !done.current) timer = setInterval(tick, 4000);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
        start();
      } else {
        stop();
      }
    };

    tick();
    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [orderId]);

  if (!order) {
    return <p className="text-zinc-400">{error ?? 'Memuat pesanan...'}</p>;
  }

  async function batalkan() {
    if (!window.confirm('Batalkan pesanan ini? Saldo akan dikembalikan.')) return;
    try {
      const o = await api<OrderView>(`/api/orders/${orderId}/cancel`, { method: 'POST' });
      setOrder(o);
      done.current = true;
      toast.success('Pesanan dibatalkan, saldo dikembalikan');
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  async function selesai() {
    try {
      const o = await api<OrderView>(`/api/orders/${orderId}/finish`, { method: 'POST' });
      setOrder(o);
      toast.success('Pesanan selesai');
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div className="space-y-4">
      <div className={cardCls + ' text-center'}>
        <p className="text-sm text-zinc-400">{order.serviceName ?? order.service} · {order.countryName ?? ''}</p>
        <p className="my-2 select-all font-mono text-3xl font-bold">+{order.phone}</p>
        <button
          className={ghostBtnCls}
          onClick={() => navigator.clipboard.writeText(order.phone).then(() => toast.success('Nomor disalin'))}
        >
          Salin nomor
        </button>
        <p className="mt-3 text-sm text-zinc-400">
          Sisa waktu: <Countdown expiresAt={order.expiresAt} />
        </p>
      </div>

      {order.status === 'PENDING' && (
        <div className={cardCls + ' space-y-3 text-center'}>
          <p>Menunggu OTP ⏳</p>
          <button className={ghostBtnCls} onClick={batalkan}>Batalkan</button>
        </div>
      )}

      {order.status === 'OK' && !order.finishedAt && order.otp && (
        <OtpCard code={order.otp} sms={order.sms} onFinish={selesai} />
      )}

      {order.status === 'OK' && order.finishedAt && (
        <div className={cardCls + ' text-center'}>
          <p>Pesanan selesai ✅</p>
          <Link href="/buy" className={btnCls + ' mt-3 inline-block'}>Beli lagi</Link>
        </div>
      )}

      {(order.status === 'CANCELLED' || order.status === 'EXPIRED' || order.status === 'REFUNDED') && (
        <div className={cardCls + ' space-y-3 text-center'}>
          <p>Status: {statusLabel(order.status)}</p>
          {order.status === 'REFUNDED' && <p className="text-sm text-zinc-400">Saldo {rupiah(order.priceCharged)} sudah dikembalikan.</p>}
          <Link href="/buy" className={btnCls + ' inline-block'}>Kembali ke pembelian</Link>
        </div>
      )}
    </div>
  );
}
