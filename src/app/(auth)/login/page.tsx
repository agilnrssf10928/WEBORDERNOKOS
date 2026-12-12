'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { toast } from 'sonner';
import { btnCls, inputCls } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const res = await signIn('credentials', {
      email: String(f.get('email')),
      password: String(f.get('password')),
      redirect: false,
    });
    setBusy(false);
    if (res?.error) return toast.error('Email atau password salah');
    router.push('/dashboard');
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
        <h1 className="text-xl font-bold">Masuk</h1>
        <input name="email" type="email" required placeholder="Email" className={inputCls} />
        <input name="password" type="password" required placeholder="Password" className={inputCls} />
        <button type="submit" disabled={busy} className={btnCls + ' w-full'}>
          {busy ? 'Memproses...' : 'Masuk'}
        </button>
        <p className="text-center text-sm text-zinc-400">
          Belum punya akun?{' '}
          <Link href="/register" className="text-emerald-400">Daftar</Link>
        </p>
      </form>
    </main>
  );
}
