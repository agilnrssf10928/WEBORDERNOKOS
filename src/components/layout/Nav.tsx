'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

const ITEMS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/buy', label: 'Beli' },
  { href: '/orders', label: 'Riwayat' },
  { href: '/deposit', label: 'Deposit' },
];

// Sidebar di desktop, bottom nav di mobile.
export function Nav() {
  const path = usePathname();
  const logout = () => signOut({ callbackUrl: '/login' });

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-56 flex-col border-r border-zinc-800 bg-zinc-950 p-4 md:flex">
        <p className="mb-6 font-bold">Nokos Reseller</p>
        <div className="space-y-1">
          {ITEMS.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              className={`block rounded-lg px-3 py-2 text-sm ${
                path.startsWith(i.href) ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {i.label}
            </Link>
          ))}
        </div>
        <Link href="/history" className="mt-2 px-3 py-2 text-sm text-zinc-400 hover:text-white">Mutasi saldo</Link>
        <button onClick={logout} className="mt-auto px-3 py-2 text-left text-sm text-zinc-400 hover:text-white">
          Keluar
        </button>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 flex justify-around border-t border-zinc-800 bg-zinc-950 p-2 md:hidden">
        {ITEMS.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className={`px-2 py-1 text-xs ${path.startsWith(i.href) ? 'text-emerald-400' : 'text-zinc-400'}`}
          >
            {i.label}
          </Link>
        ))}
        <button onClick={logout} className="px-2 py-1 text-xs text-zinc-400">Keluar</button>
      </nav>
    </>
  );
}
