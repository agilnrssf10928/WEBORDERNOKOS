'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { SaldoCard } from '@/components/dashboard/SaldoCard';
import { StatsGrid } from '@/components/dashboard/StatsGrid';
import { cardCls, statusLabel } from '@/components/ui';
import type { Me, OrderView, Page } from '@/types/views';

export default function DashboardPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [recent, setRecent] = useState<OrderView[]>([]);

  useEffect(() => {
    api<Me>('/api/me').then(setMe).catch((e) => toast.error((e as Error).message));
    api<Page<OrderView>>('/api/orders?limit=5').then((r) => setRecent(r.items)).catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Halo{me?.name ? `, ${me.name}` : ''}</h1>
      {me && <SaldoCard balance={me.balance} />}
      {me && <StatsGrid stats={me.stats} />}
      <div className={cardCls}>
        <p className="mb-2 font-medium">5 pesanan terakhir</p>
        {recent.length === 0 && <p className="text-sm text-zinc-500">Belum ada pesanan</p>}
        <ul className="divide-y divide-zinc-800">
          {recent.map((o) => (
            <li key={o.id}>
              <Link href={`/orders/${o.id}`} className="flex justify-between py-2 text-sm hover:text-emerald-400">
                <span>{o.serviceName ?? o.service} · {o.phone}</span>
                <span className="text-zinc-400">{statusLabel(o.status)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
