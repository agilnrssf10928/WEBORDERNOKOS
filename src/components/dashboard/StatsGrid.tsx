import { cardCls, rupiah } from '@/components/ui';

export function StatsGrid({ stats }: { stats: { total: number; ok: number; spent: number } }) {
  const items = [
    { label: 'Total pesanan', value: String(stats.total) },
    { label: 'OTP sukses', value: String(stats.ok) },
    { label: 'Total dibelanjakan', value: rupiah(stats.spent) },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((i) => (
        <div key={i.label} className={cardCls}>
          <p className="text-xs text-zinc-400">{i.label}</p>
          <p className="mt-1 text-lg font-semibold">{i.value}</p>
        </div>
      ))}
    </div>
  );
}
