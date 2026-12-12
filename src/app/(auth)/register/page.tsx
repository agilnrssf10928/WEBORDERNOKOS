'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { btnCls, inputCls } from '@/components/ui';

export default function RegisterPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email'));
    const password = String(f.get('password'));
    const name = String(f.get('name') || '');
    setBusy(true);
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: name || undefined, email, password }),
      });
      const res = await signIn('credentials', { email, password, redirect: false });
      if (res?.error) throw new Error('Akun dibuat, tapi login gagal. Coba masuk manual');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h1 className="text-xl font-bold">Daftar</h1>
        <input name="name" placeholder="Nama (opsional)" className={inputCls} />
        <input name="email" type="email" required placeholder="Email" className={inputCls} />
        <input name="password" type="password" required minLength={8} placeholder="Password (min 8 karakter)" className={inputCls} />
        <button type="submit" disabled={busy} className={btnCls + ' w-full'}>
          {busy ? 'Memproses...' : 'Daftar'}
        </button>
        <p className="text-center text-sm text-zinc-400">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-emerald-400">Masuk</Link>
        </p>
      </form>
    </main>
  );
}
