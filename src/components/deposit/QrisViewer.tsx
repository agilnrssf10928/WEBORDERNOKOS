'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { btnCls, cardCls, rupiah, statusLabel } from '@/components/ui';
import type { DepositView } from '@/types/views';
import { Countdown } from '@/components/order/Countdown';

// Polling status tiap 5 detik. Saldo di-credit oleh server saat status paid.
export function QrisViewer({ depositId }: { depositId: string }) {
  const router = useRouter();
  const [dep, setDep] = useState<DepositView | null>(null);

  useEffect(() => {
    let finished = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    const tick = async () => {
      if (finished) return;
      try {
        const d = await api<DepositView>(`/api/deposits/${depositId}/status`);
        setDep(d);
        if (d.status !== 'PENDING') {
          finished = true;
          if (timer) clearInterval(timer);
          if (d.status === 'PAID') {
            toast.success('Deposit berhasil, saldo bertambah');
            router.push('/dashboard');
          }
        }
      } catch (e) {
        toast.error((e as Error).message);
      }
    };

    tick();
    timer = setInterval(tick, 5000);
    return () => {
      finished = true;
      if (timer) clearInterval(timer);
    };
  }, [depositId, router]);

  if (!dep) return <p className="text-zinc-400">Memuat deposit...</p>;

  if (dep.status === 'PENDING') {
    return (
      <div className={cardCls + ' space-y-4 text-center'}>
        <p className="text-sm text-zinc-400">Scan QRIS untuk membayar</p>
        <p className="text-2xl font-bold">{rupiah(dep.payAmount)}</p>
        {/* Gambar QR dari nokos dalam bentuk data URL, jadi tidak lewat optimasi next/image. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dep.qrisUrl} alt="QRIS" className="mx-auto w-64 max-w-full rounded-lg bg-white p-2" />
        <p className="text-sm text-zinc-400">
          Sisa waktu: <Countdown expiresAt={dep.expiresAt} />
        </p>
        {dep.bonusAmount ? (
          <p className="text-xs text-zinc-500">Bonus {dep.bonusPercent}% ({rupiah(dep.bonusAmount)}) dari provider. Lihat catatan di README.</p>
        ) : null}
      </div>
    );
  }

  if (dep.status === 'PAID') {
    return <p className="text-center text-emerald-400">Pembayaran diterima, mengarahkan ke dashboard...</p>;
  }

  return (
    <div className={cardCls + ' space-y-3 text-center'}>
      <p>Status: {statusLabel(dep.status)}</p>
      <Link href="/deposit" className={btnCls + ' inline-block'}>Buat deposit baru</Link>
    </div>
  );
}
