import Link from 'next/link';
import { btnCls, ghostBtnCls, cardCls, rupiah } from '@/components/ui';

export function SaldoCard({ balance }: { balance: number }) {
  return (
    <div className={cardCls}>
      <p className="text-sm text-zinc-400">Saldo kamu</p>
      <p className="my-2 text-3xl font-bold">{rupiah(balance)}</p>
      <div className="flex flex-wrap gap-2">
        <Link href="/deposit" className={btnCls}>Top Up</Link>
        <Link href="/buy" className={ghostBtnCls}>Beli Nomor</Link>
        <Link href="/history" className={ghostBtnCls}>Mutasi</Link>
      </div>
    </div>
  );
}
