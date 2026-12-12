// Helper fetch untuk client. Otomatis membuka amplop { success, data, error } dari API kita.
// Tidak mengimpor apa pun dari server, jadi aman dipakai di komponen 'use client'.
export async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers as Record<string, string>) },
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.error ?? 'Terjadi kesalahan, coba lagi');
  }
  return json.data as T;
}
