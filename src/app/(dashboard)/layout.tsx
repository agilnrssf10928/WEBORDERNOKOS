import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { Nav } from '@/components/layout/Nav';

// Auth guard di sisi server. Semua API juga tetap cek session sendiri.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="pb-24 md:pl-56">
        <div className="mx-auto max-w-3xl p-4">{children}</div>
      </main>
    </div>
  );
}
