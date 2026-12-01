import { useEffect, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './components';
import type { User } from './store';

export const btn = 'min-h-11 rounded-xl px-4 text-sm font-semibold transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50';
export const primary = `${btn} bg-[#5685f6] text-[#0f1d3d]`;
export const pink = `${btn} bg-[#ef62b4] text-[#30172b]`;
export const ghost = `${btn} border border-[#586b92] text-slate-100`;
export const danger = `${btn} border border-pink-300 text-pink-200`;
export const input = 'min-h-11 w-full rounded-xl bg-white px-3 text-sm text-[#222738]';
export const card = 'rounded-2xl border border-[#4b5875] bg-[#35415f]';
export const borders: Record<string, string> = { Biru: '#5685f6', Pink: '#ea50ae', Lime: '#b8ff20', Emas: '#f3d277' };
export const gradeLabel = (s: number) => (s >= 90 ? 'Excellent' : s >= 75 ? 'Good' : s >= 60 ? 'Satisfactory' : 'Needs Improvement');
export const fmt = (t: number) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k); }, [onClose]);
  return <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/65 p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div role="dialog" aria-modal="true" aria-label={title} className={`my-auto max-h-[92vh] w-full overflow-y-auto rounded-2xl border border-[#586b92] bg-[#35415f] p-6 shadow-2xl ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
      <div className="mb-5 flex items-center justify-between gap-3"><h2 className="text-xl font-bold">{title}</h2><button aria-label="Tutup" className={ghost} onClick={onClose}><Icon name="x" className="h-4 w-4" /></button></div>{children}
    </div></div>;
}
export function Confirm({ title, text, label, onYes, onNo }: { title: string; text: string; label: string; onYes: () => void; onNo: () => void }) {
  return <Modal title={title} onClose={onNo}><p className="text-sm leading-6 text-slate-200">{text}</p><div className="mt-6 flex justify-end gap-3"><button className={ghost} onClick={onNo}>Batal</button><button className={pink} onClick={onYes}>{label}</button></div></Modal>;
}
export function Empty({ icon = 'book', title, text }: { icon?: IconName; title: string; text?: string }) {
  return <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#586b92] px-6 py-10 text-center"><span className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#40527d] text-[#9abaff]"><Icon name={icon} className="h-8 w-8" /></span><p className="font-bold">{title}</p>{text && <p className="mt-1 max-w-sm text-sm text-slate-300">{text}</p>}</div>;
}
export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="mb-4 block text-sm font-semibold text-slate-200">{label}<div className="mt-2 font-normal">{children}</div>{hint && <span className="mt-1 block text-xs font-normal text-slate-300">{hint}</span>}</label>;
}
export function Avatar({ user, size = 40 }: { user: Pick<User, 'name' | 'avatar' | 'border'>; size?: number }) {
  const s = { width: size, height: size, borderColor: user.border || '#a3b6df' };
  return user.avatar ? <img src={user.avatar} alt={`Foto ${user.name}`} style={s} className="shrink-0 rounded-full border-[3px] object-cover" />
    : <span style={{ ...s, fontSize: size / 3 }} className="flex shrink-0 items-center justify-center rounded-full border-[3px] bg-[#edcdb5] font-extrabold text-[#38415b]">{user.name.slice(0, 2).toUpperCase()}</span>;
}
/** Mengecilkan foto menjadi JPEG 160px agar muat di penyimpanan lokal. */
export function fileToAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('File harus berupa gambar.'));
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d')!; const m = Math.min(img.width, img.height); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 160, 160); URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.8)); };
    img.onerror = () => reject(new Error('Gambar tidak dapat dibaca.')); img.src = url;
  });
}
export function useToast(): [string, (m: string) => void] {
  const [m, set] = useState('');
  useEffect(() => { if (m) { const t = setTimeout(() => set(''), 5000); return () => clearTimeout(t); } }, [m]);
  return [m, set];
}
