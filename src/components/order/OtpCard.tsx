'use client';
import { toast } from 'sonner';
import { btnCls, cardCls } from '@/components/ui';

export function OtpCard({ code, sms, onFinish }: { code: string; sms: string | null; onFinish: () => void }) {
  return (
    <div className={cardCls + ' text-center'}>
      <p className="text-sm text-zinc-400">Kode OTP</p>
      <p className="my-2 font-mono text-5xl font-bold tracking-widest text-emerald-400">{code}</p>
      {sms && <p className="break-words text-xs text-zinc-500">{sms}</p>}
      <div className="mt-4 flex justify-center gap-2">
        <button
          className={btnCls}
          onClick={() => navigator.clipboard.writeText(code).then(() => toast.success('OTP disalin'))}
        >
          Salin OTP
        </button>
        <button className={btnCls} onClick={onFinish}>Selesai</button>
      </div>
    </div>
  );
}
