import { useState, type ReactNode } from 'react';
import { curriculum, Icon, type IconName } from './components';
import { Brand } from './Landing';
import { gradeSubmission, newUser, roomQuestions, uid, update, useDB, type Badge, type DB, type Material, type Question, type Role, type Room, type User } from './store';
import { Avatar, Confirm, Empty, Field, Modal, btn, card, danger, fileToAvatar, fmt, ghost, gradeLabel, input, pink, primary, useToast } from './ui';

const menus: [string, IconName][] = [['Dashboard', 'grid'], ['Siswa', 'users'], ['Materi', 'book'], ['Soal & Kuis', 'code'], ['Progress & Nilai', 'chart'], ['Gamifikasi', 'trophy'], ['Pengumuman', 'megaphone'], ['Pengaturan', 'settings']];
const lvName = (l: number) => `Level ${l === 4 ? 'PRO' : l}`;
const badge = (c: string) => `inline-flex rounded-full px-3 py-1 text-xs font-bold ${c}`;
const statusCls: Record<string, string> = { aktif: 'bg-[#2f4d3a] text-[#c4ee8f]', nonaktif: 'bg-[#4a5168] text-slate-200', menunggu: 'bg-[#5b4a2a] text-[#f3d277]', ditolak: 'bg-[#5b2f4a] text-pink-200', publish: 'bg-[#2f4d3a] text-[#c4ee8f]', draft: 'bg-[#4a5168] text-slate-200' };
const publishedCount = (d: DB) => Math.max(1, d.materials.filter(m => m.status === 'publish').length);
const pct = (d: DB, u: User) => Math.min(100, Math.round(u.completed.length / publishedCount(d) * 100));
const Th = ({ children }: { children?: ReactNode }) => <th className="whitespace-nowrap px-3 py-3 text-left text-xs font-bold tracking-wider text-slate-300">{children}</th>;
const Td = ({ children, c = '' }: { children?: ReactNode; c?: string }) => <td className={`px-3 py-3 align-middle text-sm ${c}`}>{children}</td>;
const Table = ({ head, children }: { head: string[]; children: ReactNode }) => <div className="overflow-x-auto"><table className="w-full min-w-[640px] border-collapse"><thead><tr className="border-b border-[#4b5875]">{head.map(h => <Th key={h}>{h}</Th>)}</tr></thead><tbody className="divide-y divide-[#43506b]">{children}</tbody></table></div>;
const LevelFilter = ({ v, set }: { v: number; set: (n: number) => void }) => <select aria-label="Filter level" className={`${input} !w-auto`} value={v} onChange={e => set(Number(e.target.value))}><option value={0}>Semua level</option>{[1, 2, 3, 4].map(l => <option key={l} value={l}>{lvName(l)}</option>)}</select>;

export default function AdminApp({ me, onLogout }: { me: User; onLogout: () => void }) {
  const db = useDB();
  const [page, setPage] = useState('Dashboard'); const [q, setQ] = useState(''); const [drawer, setDrawer] = useState(false); const [bell, setBell] = useState(false); const [out, setOut] = useState(false);
  const pending = db.users.filter(u => u.status === 'menunggu');
  const go = (p: string) => { setPage(p); setDrawer(false); setBell(false); };
  return <div className="min-h-screen overflow-x-hidden bg-[#2c3041] font-sans text-[#f5f6fc]">
    {drawer && <button aria-label="Tutup menu" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setDrawer(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-[#323b53] px-4 py-7 transition-transform lg:translate-x-0 ${drawer ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="mb-8 px-3"><Brand /><span className="mt-1 block text-xs font-bold tracking-[.12em] text-slate-200">PYTHON ACADEMY</span><span className="mt-3 inline-block rounded-full bg-[#ef62b4]/20 px-3 py-1 text-xs font-bold text-pink-200">Panel Admin</span></div>
      <nav className="space-y-1.5">{menus.map(([n, i]) => <button key={n} aria-current={page === n ? 'page' : undefined} onClick={() => go(n)} className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-left text-sm font-semibold transition hover:bg-[#29344e] focus-visible:ring-2 ${page === n ? 'bg-[#26334f] text-[#9abaff]' : 'text-slate-200'}`}><Icon name={i} />{n}{page === n && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#82a7ff]" />}{n === 'Siswa' && pending.length > 0 && <span className="ml-auto rounded-full bg-[#ef62b4] px-2 text-xs text-[#30172b]">{pending.length}</span>}</button>)}</nav>
      <button onClick={() => setOut(true)} className="mt-auto flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm font-semibold text-pink-200 hover:bg-[#29344e]"><Icon name="logout" />Logout</button>
    </aside>
    <div className="min-w-0 lg:ml-[250px]">
      <header className="sticky top-0 z-20 flex min-h-[76px] items-center gap-3 border-b border-[#41485d] bg-[#2c3041]/95 px-4 backdrop-blur md:px-8">
        <button className={`${btn} lg:hidden`} aria-label="Buka menu" onClick={() => setDrawer(true)}><Icon name="menu" /></button>
        <div className="relative max-w-md flex-1"><Icon name="search" className="absolute left-3 top-3 h-5 w-5 text-slate-500" /><input aria-label="Cari siswa atau materi" value={q} onChange={e => setQ(e.target.value)} placeholder="Cari siswa / materi…" className={`${input} pl-10`} /></div>
        <div className="relative ml-auto"><button className={`${btn} relative`} aria-label="Notifikasi" onClick={() => setBell(!bell)}><Icon name="bell" />{pending.length > 0 && <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-[#ef62b4]" />}</button>
          {bell && <div className="absolute right-0 top-14 z-30 w-72 rounded-2xl border border-[#586b92] bg-[#35415f] p-3 shadow-xl"><p className="mb-2 px-2 text-sm font-bold">Pendaftaran baru</p>{pending.length === 0 ? <p className="px-2 pb-2 text-sm text-slate-300">Tidak ada akun menunggu persetujuan.</p> : <>{pending.map(u => <p key={u.username} className="px-2 py-1 text-sm">{u.name} <span className="text-slate-300">@{u.username}</span></p>)}<button className={`${primary} mt-2 w-full`} onClick={() => go('Siswa')}>Tinjau di Siswa</button></>}</div>}</div>
        <div className="flex items-center gap-3"><Avatar user={me} size={42} /><div className="hidden text-sm leading-tight sm:block"><p className="font-bold">{me.name}</p><p className="text-xs text-slate-300">{me.role === 'super' ? 'Super Admin' : 'Admin Pengajar'}</p></div></div>
      </header>
      <main className="mx-auto max-w-[1400px] space-y-6 px-4 py-6 md:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight">{page}</h1>
        {page === 'Dashboard' && <Dashboard q={q} go={go} />}
        {page === 'Siswa' && <><Pending /><StudentsSection q={q} /></>}
        {page === 'Materi' && <><ModuleAccess /><MaterialsSection q={q} /></>}
        {page === 'Soal & Kuis' && <QuizSection q={q} />}
        {page === 'Progress & Nilai' && <ProgressSection />}
        {page === 'Gamifikasi' && <Gamification />}
        {page === 'Pengumuman' && <Announcements />}
        {page === 'Pengaturan' && <AdminSettings me={me} />}
      </main>
    </div>
    {out && <Confirm title="Logout" text="Keluar dari panel admin?" label="Logout" onYes={onLogout} onNo={() => setOut(false)} />}
  </div>;
}

function Bars({ data, suffix = '' }: { data: { label: string; value: number }[]; suffix?: string }) {
  const max = Math.max(1, ...data.map(d => d.value));
  return <div className="flex h-44 items-end gap-3">{data.map(d => <div key={d.label} className="flex flex-1 flex-col items-center justify-end gap-1"><span className="text-xs font-bold">{d.value}{suffix}</span><div className="w-full rounded-t-lg bg-gradient-to-t from-[#5685f6] to-[#9abaff]" style={{ height: `${Math.max(3, d.value / max * 120)}px` }} /><span className="text-xs text-slate-300">{d.label}</span></div>)}</div>;
}

function Dashboard({ q, go }: { q: string; go: (p: string) => void }) {
  const db = useDB(); const st = db.users.filter(u => u.role === 'student' && (u.status === 'aktif' || u.status === 'nonaktif'));
  const today = new Date().toDateString(); const activeToday = st.filter(u => u.lastActive && new Date(u.lastActive).toDateString() === today).length;
  const done = st.reduce((n, u) => n + u.completed.length, 0);
  const all = [...st.flatMap(u => u.scores.map(s => s.score)), ...db.submissions.filter(s => s.score !== undefined).map(s => s.score!)];
  const avg = all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : null;
  const week = 7 * 864e5; const now = Date.now();
  const weekly = [5, 4, 3, 2, 1, 0].map(i => ({ label: i === 0 ? 'Ini' : `-${i}m`, value: db.log.filter(l => l.at > now - (i + 1) * week && l.at <= now - i * week).length }));
  const levels = [1, 2, 3, 4].map(l => { const mats = db.materials.filter(m => m.level === l && m.status === 'publish'); const total = mats.length * st.length; const c = st.reduce((n, u) => n + mats.filter(m => u.completed.includes(m.id)).length, 0); return { label: `L${l === 4 ? 'PRO' : l}`, value: total ? Math.round(c / total * 100) : 0 }; });
  const stats: [string, string | number, IconName][] = [['Total Siswa', st.length, 'users'], ['Siswa Aktif Hari Ini', activeToday, 'star'], ['Materi Selesai', done, 'check'], ['Rata-rata Nilai', avg ?? '–', 'award']];
  return <>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(([l, v, i], k) => <div key={l} className={`${card} flex items-center gap-4 p-5`}><span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${['bg-[#40527d] text-[#9abaff]', 'bg-[#5b4a2a] text-[#f3d277]', 'bg-[#2f4d3a] text-[#c4ee8f]', 'bg-[#5b2f4a] text-pink-200'][k]}`}><Icon name={i} className="h-7 w-7" /></span><div><p className="text-3xl font-extrabold">{v}</p><p className="text-sm text-slate-300">{l}</p></div></div>)}</div>
    <div className="grid gap-4 xl:grid-cols-2"><div className={`${card} p-5`}><h2 className="mb-4 font-bold">Progress siswa per minggu <span className="text-xs font-normal text-slate-300">(pelajaran dinilai lulus)</span></h2>{db.log.length ? <Bars data={weekly} /> : <Empty icon="chart" title="Belum ada pelajaran selesai" text="Grafik terisi setelah admin menilai tugas siswa." />}</div>
      <div className={`${card} p-5`}><h2 className="mb-4 font-bold">Penyelesaian per level</h2>{st.length ? <Bars data={levels} suffix="%" /> : <Empty icon="chart" title="Belum ada siswa" />}</div></div>
    <div className={`${card} p-5`}><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Siswa terbaru</h2><button className={ghost} onClick={() => go('Siswa')}>Lihat semua</button></div><StudentsSection q={q} compact /></div>
    <div className={`${card} p-5`}><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Materi</h2><button className={ghost} onClick={() => go('Materi')}>Kelola</button></div><MaterialsSection q={q} compact /></div>
  </>;
}

function Pending() {
  const db = useDB(); const list = db.users.filter(u => u.status === 'menunggu');
  if (!list.length) return null;
  const set = (u: User, s: User['status']) => update(d => { const x = d.users.find(y => y.username === u.username); if (x) x.status = s; d.notices = d.notices.filter(n => n.username !== u.username); });
  return <div className="rounded-2xl border border-[#ef62b4]/60 bg-[#4a3552] p-5"><h2 className="mb-3 font-bold">Menunggu persetujuan ({list.length})</h2>{list.map(u => <div key={u.username} className="flex flex-wrap items-center gap-3 border-t border-[#6b4c70] py-3"><span className="flex-1 text-sm">{u.name} <span className="text-slate-300">@{u.username} · daftar {fmt(u.created)}</span></span><button className={primary} onClick={() => set(u, 'aktif')}>Izinkan</button><button className={danger} onClick={() => set(u, 'ditolak')}>Tolak</button></div>)}</div>;
}

function StudentsSection({ q, compact }: { q: string; compact?: boolean }) {
  const db = useDB(); const [lv, setLv] = useState(0); const [stf, setStf] = useState('semua');
  const [edit, setEdit] = useState<User | 'new' | null>(null); const [view, setView] = useState<User | null>(null); const [reset, setReset] = useState<User | null>(null); const [off, setOff] = useState<User | null>(null);
  let rows = db.users.filter(u => u.role === 'student' && (u.name + u.username).toLowerCase().includes(q.toLowerCase()) && (!lv || u.level === lv) && (stf === 'semua' || u.status === stf));
  if (compact) rows = [...rows].sort((a, b) => b.created - a.created).slice(0, 5);
  const toggle = (u: User, s: User['status']) => update(d => { const x = d.users.find(y => y.username === u.username); if (x) x.status = s; });
  return <div className={compact ? '' : `${card} p-5`}>
    {!compact && <div className="mb-4 flex flex-wrap items-center gap-3"><LevelFilter v={lv} set={setLv} /><select aria-label="Filter status" className={`${input} !w-auto`} value={stf} onChange={e => setStf(e.target.value)}>{['semua', 'aktif', 'nonaktif', 'menunggu', 'ditolak'].map(s => <option key={s}>{s}</option>)}</select><button className={`${primary} ml-auto flex items-center gap-2`} onClick={() => setEdit('new')}><Icon name="plus" className="h-4 w-4" />Tambah siswa</button></div>}
    {rows.length === 0 ? <Empty icon="users" title="Tidak ada siswa" text="Tambahkan siswa atau ubah pencarian dan filter." /> :
      <Table head={['Siswa', 'Username', 'Level', 'XP', 'Progress', 'Status', 'Aksi']}>{rows.map(u => <tr key={u.username}><Td><div className="flex items-center gap-3"><Avatar user={u} size={38} /><span className="font-semibold">{u.name}</span></div></Td><Td>@{u.username}</Td><Td>{lvName(u.level)}</Td><Td>{u.xp}</Td>
        <Td><div className="flex min-w-24 items-center gap-2"><div className="h-1.5 flex-1 rounded-full bg-[#4b546b]"><div className="h-full rounded-full bg-[#8ba5ff]" style={{ width: `${pct(db, u)}%` }} /></div>{pct(db, u)}%</div></Td>
        <Td><span className={badge(statusCls[u.status])}>{u.status === 'aktif' ? 'Aktif' : u.status === 'nonaktif' ? 'Nonaktif' : u.status}</span></Td>
        <Td><div className="flex flex-wrap gap-2"><button className={ghost} onClick={() => setView(u)}>Lihat</button><button className={ghost} onClick={() => setEdit(u)}>Edit</button><button className={ghost} onClick={() => setReset(u)}>Reset Password</button>{!compact && (u.status === 'aktif' ? <button className={danger} onClick={() => setOff(u)}>Nonaktifkan</button> : u.status === 'nonaktif' ? <button className={primary} onClick={() => toggle(u, 'aktif')}>Aktifkan</button> : null)}</div></Td></tr>)}</Table>}
    {edit && <StudentModal u={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    {view && <Modal title={view.name} onClose={() => setView(null)}><div className="flex items-center gap-4"><Avatar user={view} size={72} /><div><p className="font-bold">@{view.username}</p><p className="text-sm text-slate-300">{lvName(view.level)} · {view.xp} XP</p></div></div><p className="mt-4 text-sm">{view.bio || 'Belum ada deskripsi.'}</p><p className="mt-3 text-sm text-slate-300">{view.completed.length} pelajaran selesai · {view.scores.length} kuis dikerjakan · daftar {fmt(view.created)}</p></Modal>}
    {reset && <ResetModal u={reset} onClose={() => setReset(null)} />}
    {off && <Confirm title="Nonaktifkan akun" text={`Nonaktifkan ${off.name}? Siswa tidak bisa masuk sampai diaktifkan lagi. Progres tetap tersimpan.`} label="Nonaktifkan" onYes={() => { toggle(off, 'nonaktif'); setOff(null); }} onNo={() => setOff(null)} />}
  </div>;
}
function ResetModal({ u, onClose }: { u: User; onClose: () => void }) {
  const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  return <Modal title={`Reset password: ${u.name}`} onClose={onClose}><Field label="Password baru"><input className={input} value={pw} onChange={e => setPw(e.target.value)} /></Field>{err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}<div className="flex justify-end gap-3"><button className={ghost} onClick={onClose}>Batal</button><button className={primary} onClick={() => { if (pw.length < 4) return setErr('Minimal 4 karakter.'); update(d => { const x = d.users.find(y => y.username === u.username); if (x) x.password = pw; }); onClose(); }}>Simpan</button></div></Modal>;
}
function StudentModal({ u, onClose }: { u: User | null; onClose: () => void }) {
  const db = useDB(); const [f, setF] = useState({ name: u?.name ?? '', username: u?.username ?? '', password: '', level: u?.level ?? 1, status: (u?.status === 'nonaktif' ? 'nonaktif' : 'aktif') as 'aktif' | 'nonaktif' });
  const [err, setErr] = useState(''); const [ask, setAsk] = useState(false);
  function save() {
    if (!f.name.trim()) return setErr('Nama wajib diisi.');
    if (!u) {
      if (!/^[A-Za-z0-9_]{3,20}$/.test(f.username)) return setErr('Username 3–20 karakter: huruf, angka, atau _.');
      if (db.users.some(x => x.username.toLowerCase() === f.username.toLowerCase())) return setErr('Username sudah dipakai.');
      if (f.password.length < 4) return setErr('Password minimal 4 karakter.');
      update(d => { d.users.push(newUser({ name: f.name.trim(), username: f.username, password: f.password, level: f.level, status: f.status })); });
    } else {
      if (f.password && f.password.length < 4) return setErr('Password minimal 4 karakter.');
      update(d => { const x = d.users.find(y => y.username === u.username); if (x) { x.name = f.name.trim(); x.level = f.level; x.status = f.status; if (f.password) x.password = f.password; } });
    }
    onClose();
  }
  return <Modal title={u ? 'Edit siswa' : 'Tambah siswa'} onClose={onClose}>
    <Field label="Nama"><input className={input} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
    <Field label="Username"><input className={input} disabled={!!u} value={f.username} onChange={e => setF({ ...f, username: e.target.value })} /></Field>
    <Field label="Password" hint={u ? 'Kosongkan jika tidak diganti.' : undefined}><input className={input} value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></Field>
    <div className="grid grid-cols-2 gap-3"><Field label="Level awal"><select className={input} value={f.level} onChange={e => setF({ ...f, level: Number(e.target.value) })}>{[1, 2, 3, 4].map(l => <option key={l} value={l}>{lvName(l)}</option>)}</select></Field><Field label="Status"><select className={input} value={f.status} onChange={e => setF({ ...f, status: e.target.value as 'aktif' | 'nonaktif' })}><option value="aktif">Aktif</option><option value="nonaktif">Nonaktif</option></select></Field></div>
    {err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}<div className="flex justify-end gap-3"><button className={ghost} onClick={onClose}>Batal</button><button className={primary} onClick={() => (u?.status === 'aktif' && f.status === 'nonaktif' ? setAsk(true) : save())}>Simpan</button></div>
    {ask && <Confirm title="Nonaktifkan akun" text="Siswa tidak akan bisa masuk setelah ini. Lanjutkan?" label="Nonaktifkan" onYes={save} onNo={() => setAsk(false)} />}
  </Modal>;
}

function ModuleAccess() {
  const db = useDB(); const [lv, setLv] = useState(1);
  const count = Math.max(1, Math.ceil(db.materials.filter(m => m.level === lv && m.status === 'publish').length / 3));
  return <div className={`${card} p-5`}><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold">Akses modul</h2><p className="text-sm text-slate-300">Siswa hanya bisa membuka modul yang kamu buka. Satu modul = 3 pelajaran berurutan.</p></div><LevelFilter v={lv} set={n => setLv(n || 1)} /></div>
    <div className="flex flex-wrap gap-3">{Array.from({ length: count }, (_, m) => { const k = `${lv - 1}-${m}`; const open = db.modulesOpen.includes(k); return <button key={k} aria-pressed={open} onClick={() => update(d => { d.modulesOpen = open ? d.modulesOpen.filter(x => x !== k) : [...d.modulesOpen, k]; })} className={`${btn} flex items-center gap-2 border ${open ? 'border-[#8ba9ff] bg-[#5685f6] text-[#0f1d3d]' : 'border-[#4a5878] bg-[#40527d]'}`}><Icon name={open ? 'check' : 'lock'} className="h-4 w-4" />Modul {m + 1}: {open ? 'Terbuka' : 'Terkunci'}</button>; })}</div></div>;
}

function MaterialsSection({ q, compact }: { q: string; compact?: boolean }) {
  const db = useDB(); const [lv, setLv] = useState(0); const [stf, setStf] = useState('semua'); const [edit, setEdit] = useState<Material | 'new' | null>(null); const [del, setDel] = useState<Material | null>(null);
  let rows = db.materials.filter(m => m.title.toLowerCase().includes(q.toLowerCase()) && (!lv || m.level === lv) && (stf === 'semua' || m.status === stf)).sort((a, b) => a.level - b.level || a.order - b.order);
  if (compact) rows = rows.slice(0, 6);
  const patch = (m: Material, p: Partial<Material>) => update(d => { const x = d.materials.find(y => y.id === m.id); if (x) Object.assign(x, p); });
  return <div className={compact ? '' : `${card} p-5`}>
    {!compact && <div className="mb-4 flex flex-wrap items-center gap-3"><LevelFilter v={lv} set={setLv} /><select aria-label="Filter status" className={`${input} !w-auto`} value={stf} onChange={e => setStf(e.target.value)}>{['semua', 'draft', 'publish'].map(s => <option key={s}>{s}</option>)}</select><button className={`${primary} ml-auto flex items-center gap-2`} onClick={() => setEdit('new')}><Icon name="plus" className="h-4 w-4" />Tambah materi</button></div>}
    {rows.length === 0 ? <Empty icon="book" title="Tidak ada materi" text="Tambahkan materi atau ubah filter." /> :
      <Table head={['Judul materi', 'Level', 'Soal', 'Status', 'Akses siswa', 'Aksi']}>{rows.map(m => <tr key={m.id}><Td c="font-semibold">{m.order}. {m.title}</Td><Td>{lvName(m.level)}</Td><Td>{db.questions.filter(x => x.materialId === m.id).length}</Td><Td><span className={badge(statusCls[m.status])}>{m.status === 'publish' ? 'Publish' : 'Draft'}</span></Td>
        <Td><button aria-pressed={m.open} className={`${ghost} flex items-center gap-2`} onClick={() => patch(m, { open: !m.open })}><Icon name={m.open ? 'check' : 'lock'} className="h-4 w-4" />{m.open ? 'Terbuka' : 'Terkunci'}</button></Td>
        <Td><div className="flex flex-wrap gap-2"><button className={ghost} onClick={() => setEdit(m)}>Edit</button><button className={danger} onClick={() => setDel(m)}>Hapus</button><button className={m.status === 'publish' ? ghost : primary} onClick={() => patch(m, { status: m.status === 'publish' ? 'draft' : 'publish' })}>{m.status === 'publish' ? 'Jadikan Draft' : 'Publish'}</button></div></Td></tr>)}</Table>}
    {edit && <MaterialModal m={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    {del && <Confirm title="Hapus materi" text={`Hapus "${del.title}"? Soal terkait akan kehilangan tautan materinya. Tindakan ini tidak dapat dibatalkan.`} label="Hapus" onNo={() => setDel(null)} onYes={() => { update(d => { d.materials = d.materials.filter(x => x.id !== del.id); d.rooms.forEach(r => { r.materialIds = r.materialIds.filter(x => x !== del.id); }); d.questions.forEach(x => { if (x.materialId === del.id) x.materialId = undefined; }); }); setDel(null); }} />}
  </div>;
}
function MaterialModal({ m, onClose }: { m: Material | null; onClose: () => void }) {
  const db = useDB(); const [f, setF] = useState({ title: m?.title ?? '', level: m?.level ?? 1, desc: m?.desc ?? '', content: m?.content ?? '', order: m?.order ?? db.materials.filter(x => x.level === 1).length + 1, status: m?.status ?? 'draft' }); const [err, setErr] = useState('');
  function save() {
    if (!f.title.trim()) return setErr('Judul wajib diisi.'); if (!(f.order >= 1)) return setErr('Urutan minimal 1.');
    update(d => { if (m) { const x = d.materials.find(y => y.id === m.id); if (x) Object.assign(x, f, { title: f.title.trim() }); } else d.materials.push({ id: Math.max(-1, ...d.materials.map(x => x.id)) + 1, open: false, ...f, title: f.title.trim() }); }); onClose();
  }
  return <Modal title={m ? 'Edit materi' : 'Tambah materi'} onClose={onClose} wide>
    <Field label="Judul"><input className={input} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
    <div className="grid gap-3 sm:grid-cols-3"><Field label="Level"><select className={input} value={f.level} onChange={e => setF({ ...f, level: Number(e.target.value) })}>{[1, 2, 3, 4].map(l => <option key={l} value={l}>{lvName(l)}</option>)}</select></Field><Field label="Urutan"><input type="number" min={1} className={input} value={f.order} onChange={e => setF({ ...f, order: Number(e.target.value) })} /></Field><Field label="Status"><select className={input} value={f.status} onChange={e => setF({ ...f, status: e.target.value as 'draft' | 'publish' })}><option value="draft">Draft</option><option value="publish">Publish</option></select></Field></div>
    <Field label="Deskripsi"><textarea rows={2} className={`${input} py-2`} value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} /></Field>
    <Field label="Video (URL) / teks materi"><textarea rows={5} className={`${input} py-2`} value={f.content} onChange={e => setF({ ...f, content: e.target.value })} /></Field>
    {err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}<p className="mb-3 text-xs text-slate-300">Catatan: isi materi tambahan tersimpan, tetapi pelajaran interaktif saat ini baru tersedia untuk Bab 1 Level 1.</p><div className="flex justify-end gap-3"><button className={ghost} onClick={onClose}>Batal</button><button className={primary} onClick={save}>Simpan</button></div>
  </Modal>;
}

function QuestionModal({ qu, defaults, onClose, onSaved }: { qu: Question | null; defaults?: Partial<Question>; onClose: () => void; onSaved?: (id: number) => void }) {
  const db = useDB();
  const [f, setF] = useState<Question>(qu ?? { id: uid(), text: '', type: 'pilihan', options: ['', '', '', ''], answer: '0', explanation: '', xp: 25, level: 1, ...defaults }); const [err, setErr] = useState('');
  function save() {
    if (!f.text.trim()) return setErr('Pertanyaan wajib diisi.');
    if (f.type === 'pilihan' && (f.options.filter(o => o.trim()).length < 2 || !f.options[Number(f.answer)]?.trim())) return setErr('Isi minimal 2 pilihan dan pilih jawaban yang benar.');
    if (f.type === 'coding' && !f.answer.trim()) return setErr('Isi output yang diharapkan.');
    if (!(f.xp >= 0)) return setErr('XP tidak valid.');
    const clean = { ...f, options: f.type === 'pilihan' ? f.options : [] };
    update(d => { const i = d.questions.findIndex(x => x.id === f.id); if (i >= 0) d.questions[i] = clean; else d.questions.push(clean); }); onSaved?.(f.id); onClose();
  }
  return <Modal title={qu ? 'Edit soal' : 'Tambah soal'} onClose={onClose} wide>
    <Field label="Pertanyaan"><textarea rows={2} className={`${input} py-2`} value={f.text} onChange={e => setF({ ...f, text: e.target.value })} /></Field>
    <div className="grid gap-3 sm:grid-cols-4"><Field label="Tipe"><select className={input} value={f.type} onChange={e => setF({ ...f, type: e.target.value as Question['type'], answer: e.target.value === 'pilihan' ? '0' : '' })}><option value="pilihan">Pilihan ganda</option><option value="coding">Coding</option></select></Field><Field label="XP"><input type="number" min={0} className={input} value={f.xp} onChange={e => setF({ ...f, xp: Number(e.target.value) })} /></Field><Field label="Level"><select className={input} value={f.level} onChange={e => setF({ ...f, level: Number(e.target.value) })}>{[1, 2, 3, 4].map(l => <option key={l} value={l}>{lvName(l)}</option>)}</select></Field>
      <Field label="Materi"><select className={input} value={f.materialId ?? ''} onChange={e => setF({ ...f, materialId: e.target.value === '' ? undefined : Number(e.target.value) })}><option value="">Tanpa materi</option>{db.materials.map(m => <option key={m.id} value={m.id}>{lvName(m.level)} · {m.title}</option>)}</select></Field></div>
    {f.type === 'pilihan' ? <Field label="Pilihan jawaban (pilih yang benar)">{f.options.map((o, i) => <div key={i} className="mb-2 flex items-center gap-3"><input type="radio" aria-label={`Jawaban benar ${i + 1}`} name="benar" checked={f.answer === String(i)} onChange={() => setF({ ...f, answer: String(i) })} /><input className={input} placeholder={`Pilihan ${i + 1}`} value={o} onChange={e => setF({ ...f, options: f.options.map((x, j) => (j === i ? e.target.value : x)) })} /></div>)}</Field>
      : <Field label="Output yang diharapkan" hint="Kode siswa dijalankan sungguhan; hasil print harus sama persis."><textarea rows={2} className={`${input} py-2 font-mono`} value={f.answer} onChange={e => setF({ ...f, answer: e.target.value })} /></Field>}
    <Field label="Penjelasan jawaban"><input className={input} value={f.explanation} onChange={e => setF({ ...f, explanation: e.target.value })} /></Field>
    {err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}<div className="flex justify-end gap-3"><button className={ghost} onClick={onClose}>Batal</button><button className={primary} onClick={save}>Simpan</button></div>
  </Modal>;
}

function QuizSection({ q }: { q: string }) {
  const db = useDB(); const [tab, setTab] = useState<'bank' | 'rooms'>('rooms'); const [lv, setLv] = useState(0);
  const [edit, setEdit] = useState<Question | 'new' | null>(null); const [del, setDel] = useState<Question | null>(null); const [room, setRoom] = useState<number | 'new' | null>(null); const [delRoom, setDelRoom] = useState<Room | null>(null);
  const rows = db.questions.filter(x => x.text.toLowerCase().includes(q.toLowerCase()) && (!lv || x.level === lv));
  const tabBtn = (t: 'bank' | 'rooms', l: string) => <button aria-pressed={tab === t} className={`${btn} border ${tab === t ? 'border-[#8ba9ff] bg-[#5685f6] text-[#0f1d3d]' : 'border-[#4a5878] bg-[#35415f]'}`} onClick={() => setTab(t)}>{l}</button>;
  return <div className="space-y-4"><div className="flex gap-3">{tabBtn('rooms', 'Room Kuis')}{tabBtn('bank', 'Bank Soal')}</div>
    {tab === 'rooms' ? <div className={`${card} p-5`}><div className="mb-4 flex items-center justify-between"><p className="text-sm text-slate-300">Room berisi soal dari bab/pelajaran yang dipilih, ditambah soal khusus room.</p><button className={`${primary} flex items-center gap-2`} onClick={() => setRoom('new')}><Icon name="plus" className="h-4 w-4" />Buat room</button></div>
      {db.rooms.length === 0 ? <Empty icon="code" title="Belum ada room kuis" /> : <div className="grid gap-4 md:grid-cols-2">{db.rooms.map(r => <div key={r.id} className="rounded-2xl border border-[#586b92] bg-[#3d4966] p-5"><h3 className="font-bold">{r.name}</h3><p className="mt-2 text-sm text-slate-300">{r.materialIds.length} bab/pelajaran dipilih · {roomQuestions(db, r).length} soal</p><div className="mt-4 flex gap-2"><button className={primary} onClick={() => setRoom(r.id)}>Kelola</button><button className={danger} onClick={() => setDelRoom(r)}>Hapus</button></div></div>)}</div>}</div>
      : <div className={`${card} p-5`}><div className="mb-4 flex flex-wrap items-center gap-3"><LevelFilter v={lv} set={setLv} /><button className={`${primary} ml-auto flex items-center gap-2`} onClick={() => setEdit('new')}><Icon name="plus" className="h-4 w-4" />Tambah soal</button></div>
        {rows.length === 0 ? <Empty icon="code" title="Tidak ada soal" /> : <Table head={['Pertanyaan', 'Tipe', 'Level', 'XP', 'Materi', 'Aksi']}>{rows.map(x => <tr key={x.id}><Td c="max-w-xs font-semibold">{x.text}</Td><Td>{x.type === 'pilihan' ? 'Pilihan ganda' : 'Coding'}</Td><Td>{lvName(x.level)}</Td><Td>{x.xp}</Td><Td>{db.materials.find(m => m.id === x.materialId)?.title ?? '–'}</Td><Td><div className="flex gap-2"><button className={ghost} onClick={() => setEdit(x)}>Edit</button><button className={danger} onClick={() => setDel(x)}>Hapus</button></div></Td></tr>)}</Table>}</div>}
    {edit && <QuestionModal qu={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    {del && <Confirm title="Hapus soal" text="Soal akan dihapus dari bank dan semua room." label="Hapus" onNo={() => setDel(null)} onYes={() => { update(d => { d.questions = d.questions.filter(x => x.id !== del.id); d.rooms.forEach(r => { r.extraIds = r.extraIds.filter(x => x !== del.id); }); }); setDel(null); }} />}
    {delRoom && <Confirm title="Hapus room" text={`Hapus room "${delRoom.name}"? Soal di bank tidak ikut terhapus.`} label="Hapus" onNo={() => setDelRoom(null)} onYes={() => { update(d => { d.rooms = d.rooms.filter(x => x.id !== delRoom.id); }); setDelRoom(null); }} />}
    {room !== null && <RoomModal id={room} onClose={() => setRoom(null)} />}
  </div>;
}
function RoomModal({ id, onClose }: { id: number | 'new'; onClose: () => void }) {
  const db = useDB(); const [rid, setRid] = useState<number | null>(id === 'new' ? null : id); const [name, setName] = useState(id === 'new' ? '' : db.rooms.find(r => r.id === id)?.name ?? ''); const [err, setErr] = useState(''); const [addQ, setAddQ] = useState(false);
  const room = db.rooms.find(r => r.id === rid);
  function create() { if (!name.trim()) return setErr('Nama room wajib diisi.'); const n = uid(); update(d => { d.rooms.push({ id: n, name: name.trim(), materialIds: [], extraIds: [] }); }); setRid(n); setErr(''); }
  const edit = (fn: (r: Room) => void) => update(d => { const r = d.rooms.find(x => x.id === rid); if (r) fn(r); });
  if (!room) return <Modal title="Buat room kuis" onClose={onClose}><Field label="Nama room"><input className={input} value={name} onChange={e => setName(e.target.value)} /></Field>{err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}<div className="flex justify-end gap-3"><button className={ghost} onClick={onClose}>Batal</button><button className={primary} onClick={create}>Buat</button></div></Modal>;
  const qs = roomQuestions(db, room); const spare = db.questions.filter(x => !qs.some(y => y.id === x.id));
  return <Modal title="Kelola room kuis" onClose={onClose} wide>
    <Field label="Nama room"><input className={input} value={room.name} onChange={e => edit(r => { r.name = e.target.value; })} /></Field>
    <p className="mb-2 text-sm font-semibold">Bab / pelajaran yang disertakan</p>
    {curriculum.map((c, l) => <details key={c.name} className="mb-2 rounded-xl border border-[#586b92] bg-[#3d4966] px-4 py-2"><summary className="min-h-9 cursor-pointer text-sm font-semibold">{lvName(l + 1)} · {c.name} <span className="font-normal text-slate-300">({db.materials.filter(m => m.level === l + 1 && room.materialIds.includes(m.id)).length} dipilih)</span></summary>
      <div className="grid gap-1 pb-2 sm:grid-cols-2">{db.materials.filter(m => m.level === l + 1).sort((a, b) => a.order - b.order).map(m => <label key={m.id} className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" checked={room.materialIds.includes(m.id)} onChange={e => edit(r => { r.materialIds = e.target.checked ? [...r.materialIds, m.id] : r.materialIds.filter(x => x !== m.id); })} />{m.order}. {m.title} <span className="text-xs text-slate-300">({db.questions.filter(x => x.materialId === m.id).length} soal)</span></label>)}</div></details>)}
    <p className="mb-2 mt-5 text-sm font-semibold">Soal dalam room ({qs.length})</p>
    {qs.length === 0 ? <Empty icon="code" title="Belum ada soal" text="Pilih bab yang sudah memiliki soal atau tambahkan soal baru." /> : qs.map(x => <div key={x.id} className="mb-2 flex items-center gap-3 rounded-xl border border-[#586b92] bg-[#3d4966] p-3 text-sm"><span className="flex-1">{x.text}<span className="block text-xs text-slate-300">{x.type === 'pilihan' ? 'Pilihan ganda' : 'Coding'} · {x.xp} XP{room.extraIds.includes(x.id) ? ' · soal khusus room' : ''}</span></span>{room.extraIds.includes(x.id) && <button className={danger} onClick={() => edit(r => { r.extraIds = r.extraIds.filter(y => y !== x.id); })}>Lepas</button>}</div>)}
    <div className="mt-4 flex flex-wrap gap-3"><button className={primary} onClick={() => setAddQ(true)}>Tambah soal baru</button>{spare.length > 0 && <select aria-label="Tambahkan soal dari bank" className={`${input} !w-auto max-w-xs`} value="" onChange={e => { const v = Number(e.target.value); if (v) edit(r => { r.extraIds.push(v); }); }}><option value="">Tambahkan dari bank soal…</option>{spare.map(x => <option key={x.id} value={x.id}>{x.text.slice(0, 60)}</option>)}</select>}</div>
    {addQ && <QuestionModal qu={null} onClose={() => setAddQ(false)} onSaved={n => edit(r => { r.extraIds.push(n); })} />}
  </Modal>;
}

function ProgressSection() {
  const db = useDB(); const [grade, setGrade] = useState<number | null>(null); const [score, setScore] = useState(''); const [fb, setFb] = useState(''); const [err, setErr] = useState(''); const [delP, setDelP] = useState<number | null>(null);
  const subs = [...db.submissions].sort((a, b) => b.at - a.at); const cur = subs.find(s => s.id === grade);
  const scores = db.users.flatMap(u => u.scores.map(s => ({ u, ...s }))).sort((a, b) => b.at - a.at);
  return <div className="space-y-5">
    <div className={`${card} p-5`}><h2 className="mb-3 font-bold">Tugas akhir pelajaran dari siswa</h2>{subs.length === 0 ? <Empty icon="check" title="Belum ada pengumpulan" text="Siswa mengirim tugas setelah kode dan evaluasi mereka benar. Admin yang memeriksa dan menilai." /> :
      <Table head={['Siswa', 'Pelajaran', 'Dikirim', 'Status', 'Nilai', 'Aksi']}>{subs.map(s => <tr key={s.id}><Td>{db.users.find(u => u.username === s.username)?.name ?? s.username}</Td><Td>{db.materials.find(m => m.id === s.materialId)?.title}</Td><Td>{fmt(s.at)}</Td><Td><span className={badge(s.status === 'dinilai' ? statusCls.aktif : s.status === 'revisi' ? statusCls.ditolak : statusCls.menunggu)}>{s.status}</span></Td><Td>{s.score !== undefined ? `${s.score} · ${gradeLabel(s.score)}` : '–'}</Td><Td><button className={s.status === 'menunggu' ? primary : ghost} onClick={() => { setGrade(s.id); setScore(String(s.score ?? '')); setFb(s.feedback ?? ''); setErr(''); }}>{s.status === 'menunggu' ? 'Periksa & nilai' : 'Ubah nilai'}</button></Td></tr>)}</Table>}</div>
    <div className={`${card} p-5`}><h2 className="mb-3 font-bold">Hasil kuis</h2>{scores.length === 0 ? <Empty icon="chart" title="Belum ada hasil kuis" /> : <Table head={['Siswa', 'Room', 'Tanggal', 'Nilai']}>{scores.slice(0, 30).map((s, i) => <tr key={i}><Td>{s.u.name}</Td><Td>{s.room}</Td><Td>{fmt(s.at)}</Td><Td>{s.score} · {gradeLabel(s.score)}</Td></tr>)}</Table>}</div>
    <div className={`${card} p-5`}><h2 className="mb-3 font-bold">Project HUB</h2>{db.projects.length === 0 ? <Empty icon="code" title="Belum ada project diajukan" /> : <Table head={['Project', 'Siswa', 'Status', 'Aksi']}>{db.projects.map(p => <tr key={p.id}><Td c="font-semibold">{p.title}</Td><Td>{db.users.find(u => u.username === p.username)?.name ?? p.username}</Td><Td><span className={badge(p.published ? statusCls.publish : statusCls.draft)}>{p.published ? 'Publish' : 'Draft'}</span></Td><Td><div className="flex gap-2"><button className={p.published ? ghost : primary} onClick={() => update(d => { const x = d.projects.find(y => y.id === p.id); if (x) x.published = !x.published; })}>{p.published ? 'Tarik' : 'Publish'}</button><button className={danger} onClick={() => setDelP(p.id)}>Hapus</button></div></Td></tr>)}</Table>}</div>
    {cur && <Modal title="Periksa tugas" onClose={() => setGrade(null)} wide><p className="mb-2 text-sm text-slate-300">{db.users.find(u => u.username === cur.username)?.name} · {db.materials.find(m => m.id === cur.materialId)?.title}</p><pre className="mb-4 max-h-60 overflow-auto rounded-xl bg-[#242b40] p-4 font-mono text-sm text-blue-200">{cur.code}</pre>
      <Field label="Nilai (0–100)" hint="Nilai 60 ke atas meluluskan pelajaran dan memberi XP. Di bawah 60 diminta revisi."><input type="number" min={0} max={100} className={input} value={score} onChange={e => setScore(e.target.value)} /></Field><Field label="Catatan untuk siswa"><textarea rows={2} className={`${input} py-2`} value={fb} onChange={e => setFb(e.target.value)} /></Field>{err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}
      <div className="flex justify-end gap-3"><button className={ghost} onClick={() => setGrade(null)}>Batal</button><button className={primary} onClick={() => { const n = Number(score); if (score === '' || !(n >= 0 && n <= 100)) return setErr('Nilai harus 0–100.'); gradeSubmission(cur.id, n, fb); setGrade(null); }}>Simpan nilai</button></div></Modal>}
    {delP !== null && <Confirm title="Hapus project" text="Project akan dihapus permanen dari HUB." label="Hapus" onNo={() => setDelP(null)} onYes={() => { update(d => { d.projects = d.projects.filter(x => x.id !== delP); }); setDelP(null); }} />}
  </div>;
}

function Gamification() {
  const db = useDB(); const [bd, setBd] = useState<Badge | 'new' | null>(null); const [delB, setDelB] = useState<Badge | null>(null); const [xpU, setXpU] = useState<User | null>(null); const [xpV, setXpV] = useState('');
  const board = db.users.filter(u => u.role === 'student' && u.status === 'aktif').sort((a, b) => b.xp - a.xp);
  return <div className="space-y-5">
    <div className={`${card} p-5`}><h2 className="mb-1 font-bold">XP per misi</h2><p className="mb-3 text-sm text-slate-300">Misi pertama adalah XP yang diberikan saat admin meluluskan pelajaran.</p>{db.missions.map(m => <div key={m.id} className="flex items-center gap-3 border-t border-[#4b5875] py-3"><input aria-label={`Nama misi ${m.name}`} className={input} value={m.name} onChange={e => update(d => { const x = d.missions.find(y => y.id === m.id); if (x) x.name = e.target.value; })} /><input aria-label={`XP ${m.name}`} type="number" min={0} className={`${input} !w-28`} value={m.xp} onChange={e => update(d => { const x = d.missions.find(y => y.id === m.id); if (x) x.xp = Math.max(0, Number(e.target.value)); })} /><span className="text-sm text-slate-300">XP</span></div>)}</div>
    <div className={`${card} p-5`}><div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Badge</h2><button className={`${primary} flex items-center gap-2`} onClick={() => setBd('new')}><Icon name="plus" className="h-4 w-4" />Tambah badge</button></div>{db.badges.length === 0 ? <Empty icon="award" title="Belum ada badge" /> : <div className="grid gap-3 md:grid-cols-2">{db.badges.map(b => <div key={b.id} className="flex items-center gap-3 rounded-xl border border-[#586b92] bg-[#3d4966] p-4"><Icon name="award" className="h-8 w-8 text-[#f3d277]" /><span className="flex-1 text-sm"><b>{b.name}</b><span className="block text-slate-300">{b.desc} · {b.minXp} XP</span></span><button className={ghost} onClick={() => setBd(b)}>Edit</button><button className={danger} onClick={() => setDelB(b)}>Hapus</button></div>)}</div>}</div>
    <div className={`${card} p-5`}><h2 className="mb-3 font-bold">Leaderboard</h2>{board.length === 0 ? <Empty icon="trophy" title="Belum ada siswa aktif" /> : <Table head={['#', 'Siswa', 'Level', 'XP', 'Aksi']}>{board.map((u, i) => <tr key={u.username}><Td>{i + 1}</Td><Td><div className="flex items-center gap-3"><Avatar user={u} size={34} />{u.name}</div></Td><Td>{lvName(u.level)}</Td><Td>{u.xp}</Td><Td><button className={ghost} onClick={() => { setXpU(u); setXpV(String(u.xp)); }}>Edit XP</button></Td></tr>)}</Table>}</div>
    {bd && <BadgeModal b={bd === 'new' ? null : bd} onClose={() => setBd(null)} />}
    {delB && <Confirm title="Hapus badge" text={`Hapus badge "${delB.name}"?`} label="Hapus" onNo={() => setDelB(null)} onYes={() => { update(d => { d.badges = d.badges.filter(x => x.id !== delB.id); }); setDelB(null); }} />}
    {xpU && <Modal title={`Edit XP: ${xpU.name}`} onClose={() => setXpU(null)}><Field label="XP"><input type="number" min={0} className={input} value={xpV} onChange={e => setXpV(e.target.value)} /></Field><div className="flex justify-end gap-3"><button className={ghost} onClick={() => setXpU(null)}>Batal</button><button className={primary} onClick={() => { const n = Number(xpV); if (!(n >= 0)) return; update(d => { const x = d.users.find(y => y.username === xpU.username); if (x) x.xp = n; }); setXpU(null); }}>Simpan</button></div></Modal>}
  </div>;
}
function BadgeModal({ b, onClose }: { b: Badge | null; onClose: () => void }) {
  const [f, setF] = useState({ name: b?.name ?? '', desc: b?.desc ?? '', minXp: b?.minXp ?? 100 }); const [err, setErr] = useState('');
  return <Modal title={b ? 'Edit badge' : 'Tambah badge'} onClose={onClose}><Field label="Nama"><input className={input} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field><Field label="Deskripsi"><input className={input} value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} /></Field><Field label="XP minimal"><input type="number" min={0} className={input} value={f.minXp} onChange={e => setF({ ...f, minXp: Number(e.target.value) })} /></Field>{err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}
    <div className="flex justify-end gap-3"><button className={ghost} onClick={onClose}>Batal</button><button className={primary} onClick={() => { if (!f.name.trim()) return setErr('Nama wajib diisi.'); update(d => { if (b) { const x = d.badges.find(y => y.id === b.id); if (x) Object.assign(x, f); } else d.badges.push({ id: uid(), ...f }); }); onClose(); }}>Simpan</button></div></Modal>;
}

function Announcements() {
  const db = useDB(); const [edit, setEdit] = useState<number | 'new' | null>(null); const [del, setDel] = useState<number | null>(null); const [f, setF] = useState({ title: '', body: '', target: 'all' as 'all' | number }); const [err, setErr] = useState('');
  const open = (id: number | 'new') => { const a = db.announcements.find(x => x.id === id); setF(a ? { title: a.title, body: a.body, target: a.target } : { title: '', body: '', target: 'all' }); setErr(''); setEdit(id); };
  return <div className={`${card} p-5`}><div className="mb-4 flex justify-end"><button className={`${primary} flex items-center gap-2`} onClick={() => open('new')}><Icon name="plus" className="h-4 w-4" />Buat pengumuman</button></div>
    {db.announcements.length === 0 ? <Empty icon="megaphone" title="Belum ada pengumuman" text="Pengumuman tampil pada siswa lewat ikon lonceng." /> : <div className="space-y-3">{[...db.announcements].sort((a, b) => b.at - a.at).map(a => <div key={a.id} className="rounded-xl border border-[#586b92] bg-[#3d4966] p-4"><div className="flex flex-wrap items-center gap-3"><h3 className="flex-1 font-bold">{a.title}</h3><span className={badge('bg-[#40527d] text-blue-100')}>{a.target === 'all' ? 'Semua siswa' : lvName(a.target)}</span><button className={ghost} onClick={() => open(a.id)}>Edit</button><button className={danger} onClick={() => setDel(a.id)}>Hapus</button></div><p className="mt-2 text-sm text-slate-200">{a.body}</p><p className="mt-1 text-xs text-slate-300">{fmt(a.at)}</p></div>)}</div>}
    {edit !== null && <Modal title={edit === 'new' ? 'Buat pengumuman' : 'Edit pengumuman'} onClose={() => setEdit(null)}><Field label="Judul"><input className={input} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field><Field label="Isi"><textarea rows={4} className={`${input} py-2`} value={f.body} onChange={e => setF({ ...f, body: e.target.value })} /></Field><Field label="Untuk"><select className={input} value={f.target} onChange={e => setF({ ...f, target: e.target.value === 'all' ? 'all' : Number(e.target.value) })}><option value="all">Semua siswa</option>{[1, 2, 3, 4].map(l => <option key={l} value={l}>{lvName(l)}</option>)}</select></Field>{err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}
      <div className="flex justify-end gap-3"><button className={ghost} onClick={() => setEdit(null)}>Batal</button><button className={primary} onClick={() => { if (!f.title.trim() || !f.body.trim()) return setErr('Judul dan isi wajib diisi.'); update(d => { if (edit === 'new') d.announcements.push({ id: uid(), at: Date.now(), ...f }); else { const x = d.announcements.find(y => y.id === edit); if (x) Object.assign(x, f); } }); setEdit(null); }}>Simpan</button></div></Modal>}
    {del !== null && <Confirm title="Hapus pengumuman" text="Pengumuman akan hilang dari semua siswa." label="Hapus" onNo={() => setDel(null)} onYes={() => { update(d => { d.announcements = d.announcements.filter(x => x.id !== del); }); setDel(null); }} />}
  </div>;
}

function AdminSettings({ me }: { me: User }) {
  const db = useDB(); const [toast, setToast] = useToast(); const [p, setP] = useState({ name: me.name, bio: me.bio, avatar: me.avatar }); const [pw, setPw] = useState({ cur: '', next: '' }); const [na, setNa] = useState({ name: '', username: '', password: '', role: 'teacher' as Role }); const [delA, setDelA] = useState<User | null>(null);
  const admins = db.users.filter(u => u.role !== 'student'); const isSuper = me.role === 'super';
  const upd = (fn: (u: User) => void, u = me) => update(d => { const x = d.users.find(y => y.username === u.username); if (x) fn(x); });
  return <div className="grid gap-5 xl:grid-cols-2">
    <div className={`${card} p-5`}><h2 className="mb-4 font-bold">Profil admin</h2><div className="mb-4 flex items-center gap-4"><Avatar user={{ ...p, border: me.border }} size={72} /><label className={`${ghost} inline-flex cursor-pointer items-center gap-2`}><Icon name="upload" className="h-4 w-4" />Ganti foto<input type="file" accept="image/*" className="sr-only" onChange={async e => { try { const f = e.target.files?.[0]; if (f) setP({ ...p, avatar: await fileToAvatar(f) }); } catch (er) { setToast((er as Error).message); } }} /></label></div><Field label="Nama"><input className={input} value={p.name} onChange={e => setP({ ...p, name: e.target.value })} /></Field><Field label="Deskripsi"><input className={input} value={p.bio} onChange={e => setP({ ...p, bio: e.target.value })} /></Field><button className={primary} onClick={() => { if (!p.name.trim()) return setToast('Nama wajib diisi.'); upd(u => Object.assign(u, p)); setToast('Profil disimpan.'); }}>Simpan profil</button></div>
    <div className={`${card} p-5`}><h2 className="mb-4 font-bold">Ganti password</h2><Field label="Password saat ini"><input type="password" className={input} value={pw.cur} onChange={e => setPw({ ...pw, cur: e.target.value })} /></Field><Field label="Password baru"><input type="password" className={input} value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></Field><button className={primary} onClick={() => { if (pw.cur !== me.password) return setToast('Password saat ini salah.'); if (pw.next.length < 4) return setToast('Password baru minimal 4 karakter.'); upd(u => { u.password = pw.next; }); setPw({ cur: '', next: '' }); setToast('Password diganti.'); }}>Ganti password</button><p className="mt-3 text-xs text-slate-300">Demo lokal: password disimpan di browser tanpa enkripsi.</p></div>
    <div className={`${card} p-5 xl:col-span-2`}><h2 className="mb-4 font-bold">Admin & peran</h2>
      <Table head={['Admin', 'Username', 'Peran', 'Aksi']}>{admins.map(a => <tr key={a.username}><Td><div className="flex items-center gap-3"><Avatar user={a} size={34} />{a.name}</div></Td><Td>@{a.username}</Td><Td><select aria-label={`Peran ${a.name}`} disabled={!isSuper || a.username === me.username} className={`${input} !w-auto`} value={a.role} onChange={e => upd(u => { u.role = e.target.value as Role; }, a)}><option value="super">Super Admin</option><option value="teacher">Admin Pengajar</option></select></Td><Td>{isSuper && a.username !== me.username && <button className={danger} onClick={() => setDelA(a)}>Hapus</button>}</Td></tr>)}</Table>
      {isSuper ? <div className="mt-5 border-t border-[#4b5875] pt-5"><h3 className="mb-3 font-semibold">Tambah admin baru</h3><div className="grid gap-3 md:grid-cols-4"><input aria-label="Nama admin" placeholder="Nama" className={input} value={na.name} onChange={e => setNa({ ...na, name: e.target.value })} /><input aria-label="Username admin" placeholder="Username" className={input} value={na.username} onChange={e => setNa({ ...na, username: e.target.value })} /><input aria-label="Password admin" placeholder="Password" className={input} value={na.password} onChange={e => setNa({ ...na, password: e.target.value })} /><select aria-label="Peran admin baru" className={input} value={na.role} onChange={e => setNa({ ...na, role: e.target.value as Role })}><option value="teacher">Admin Pengajar</option><option value="super">Super Admin</option></select></div>
        <button className={`${primary} mt-3`} onClick={() => { if (!na.name.trim()) return setToast('Nama wajib diisi.'); if (!/^[A-Za-z0-9_]{3,20}$/.test(na.username)) return setToast('Username 3–20 karakter: huruf, angka, atau _.'); if (na.password.length < 4) return setToast('Password minimal 4 karakter.'); if (db.users.some(u => u.username.toLowerCase() === na.username.toLowerCase())) return setToast('Username sudah dipakai.'); update(d => { d.users.push(newUser({ ...na, name: na.name.trim() })); }); setNa({ name: '', username: '', password: '', role: 'teacher' }); setToast('Admin ditambahkan.'); }}>Tambah admin</button></div> : <p className="mt-4 text-sm text-slate-300">Hanya Super Admin yang dapat menambah admin atau mengubah peran.</p>}</div>
    {delA && <Confirm title="Hapus admin" text={`Hapus akun admin ${delA.name}?`} label="Hapus" onNo={() => setDelA(null)} onYes={() => { update(d => { d.users = d.users.filter(x => x.username !== delA.username); }); setDelA(null); }} />}
    {toast && <div role="status" className="fixed bottom-6 right-6 z-[70] max-w-sm rounded-xl border border-[#8798bd] bg-[#405174] p-4 text-sm shadow-2xl">{toast}</div>}
  </div>;
}
