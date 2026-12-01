import { useEffect, useRef, useState } from 'react';
import { curriculum, Icon, PythonArt, type IconName } from './components';
import Classroom from './Classroom';
import AdminApp from './AdminApp';
import { Landing, RegisterForm } from './Landing';
import { AchievementsPage, AnnouncementsPage, HubPage, ProfilePage, QuizCenter } from './StudentPages';
import { update, uid, useDB, type User } from './store';
import { Avatar } from './ui';

const button = 'min-h-11 rounded-xl px-4 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300';
const nav: { name: string; icon: IconName }[] = [
  { name: 'Beranda', icon: 'home' }, { name: 'Kursus Saya', icon: 'book' },
  { name: 'HUB', icon: 'grid' }, { name: 'Prestasi Saya', icon: 'award' },
];

export default function App() {
  const db = useDB();
  const [name, setName] = useState<string | null>(() => { try { return localStorage.getItem('ins-session') || sessionStorage.getItem('ins-session'); } catch { return null; } });
  const [view, setView] = useState<'landing' | 'login' | 'register'>('landing');
  const me = name ? db.users.find(u => u.username === name && u.status === 'aktif') : undefined;
  function login(username: string, password: string, remember: boolean): string {
    const u = db.users.find(x => x.username.toLowerCase() === username.trim().toLowerCase());
    if (!u || u.password !== password) return 'Username atau password tidak sesuai.';
    if (u.status === 'menunggu') return 'Akunmu masih menunggu persetujuan admin.';
    if (u.status === 'ditolak') return 'Pendaftaran akunmu tidak disetujui. Hubungi admin.';
    if (u.status === 'nonaktif') return 'Akunmu dinonaktifkan. Hubungi admin.';
    update(d => { const x = d.users.find(y => y.username === u.username); if (x) x.lastActive = Date.now(); });
    try { (remember ? localStorage : sessionStorage).setItem('ins-session', u.username); } catch { /* sesi hanya di memori */ }
    setName(u.username); return '';
  }
  function logout() { try { localStorage.removeItem('ins-session'); sessionStorage.removeItem('ins-session'); } catch { /* abaikan */ } setName(null); setView('login'); }
  if (me) return me.role === 'student' ? <StudentApp user={me} onLogout={logout} /> : <AdminApp me={me} onLogout={logout} />;
  if (view === 'register') return <RegisterForm onBack={() => setView('login')} />;
  if (view === 'login') return <LoginView onLogin={login} onRegister={() => setView('register')} onBack={() => setView('landing')} />;
  return <div className="min-h-screen bg-[#2c3041]"><Landing onLogin={() => setView('login')} onRegister={() => setView('register')} /></div>;
}

function LoginView({ onLogin, onRegister, onBack }: { onLogin: (u: string, p: string, r: boolean) => string; onRegister: () => void; onBack: () => void }) {
  const [password, setPassword] = useState(''); const [username, setUsername] = useState(''); const [show, setShow] = useState(false); const [loginError, setLoginError] = useState(''); const [remember, setRemember] = useState(true); const [language, setLanguage] = useState('ID');
  return (
    <div className="min-h-screen bg-[#2c3041] p-8 font-sans text-white">
      <div className="flex justify-between"><button onClick={onBack} aria-label="Ke beranda"><Logo /></button><button className={button} onClick={() => setLanguage(language === 'ID' ? 'EN' : 'ID')}>{language} ⌄</button></div>
      <form className="mx-auto mt-20 max-w-sm space-y-5" onSubmit={e => { e.preventDefault(); setLoginError(onLogin(username, password, remember)); }}>
        <h1 className="mb-8 text-center text-3xl font-bold">Selamat datang kembali!</h1>
        <div className="border-b border-[#586b92] pb-3 text-center text-blue-300">Username & password</div>
        <label className="block text-sm">Username<input required value={username} onChange={e => setUsername(e.target.value)} className="mt-2 min-h-12 w-full rounded-xl bg-white px-4 text-slate-900" placeholder="Masukkan username" /></label>
        <label className="block text-sm">Password<div className="mt-2 flex rounded-xl bg-white"><input required type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} className="min-h-12 min-w-0 flex-1 rounded-xl px-4 text-slate-900" /><button type="button" className={`${button} text-slate-800`} aria-label="Tampilkan password" onClick={() => setShow(!show)}><Icon name="eye" /></button></div></label>
        <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} />Ingat sesi demo</label>
        {loginError && <p role="alert" className="text-sm text-pink-200">{loginError}</p>}
        <button className={`${button} w-full bg-[#ec59ad] font-bold text-slate-950`}>Masuk</button>
        <p className="text-center text-sm text-slate-300">Demo lokal: akun disimpan di browser ini, bukan autentikasi server.</p>
        <div className="flex items-center gap-4 text-sm text-slate-300"><hr className="flex-1" />atau<hr className="flex-1" /></div>
        <button type="button" className={`${button} w-full bg-[#5685f6] text-slate-950`} onClick={onRegister}>Buat akun</button>
      </form>
    </div>
  );
}

function StudentApp({ user, onLogout }: { user: User; onLogout: () => void }) {
  const db = useDB();
  const [page, setPage] = useState('Kursus Saya');
  const [module, setModule] = useState(0);
  const [level, setLevel] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [classroom, setClassroom] = useState(false);
  const [profile, setProfile] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [notice, setNotice] = useState('');
  const [language, setLanguage] = useState('ID');
  const [theme, setTheme] = useState(false);
  const [chat, setChat] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(false);
  const dropdown = useRef<HTMLDivElement>(null);
  const importInput = useRef<HTMLInputElement>(null);
  const completed = user.completed;
  const xp = user.xp;
  const total = Math.max(1, db.materials.filter(m => m.status === 'publish').length);
  const progress = Math.round(completed.length / total * 100);
  const mats = db.materials.filter(m => m.level === level + 1 && m.status === 'publish').sort((a, b) => a.order - b.order);
  const moduleCount = Math.max(1, Math.ceil(mats.length / 3));
  const modOpen = (m: number) => db.modulesOpen.includes(`${level}-${m}`);
  const mySub = [...db.submissions].reverse().find(s => s.username === user.username && s.materialId === 0);
  useEffect(() => {
    function close(e: MouseEvent) { if (!dropdown.current?.contains(e.target as Node)) setProfile(false); }
    function escape(e: KeyboardEvent) { if (e.key === 'Escape') { setProfile(false); setDrawer(false); } }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', escape); };
  }, []);
  useEffect(() => { if (notice) { const t = setTimeout(() => setNotice(''), 6000); return () => clearTimeout(t); } }, [notice]);
  function navigate(n: string) { setPage(n); setProfile(false); setDrawer(false); setSelectedCourse(false); }
  function openLesson(id: number) {
    const m = db.materials.find(x => x.id === id);
    if (!m || !m.open || !modOpen(Math.floor(mats.findIndex(x => x.id === id) / 3))) return setNotice('Pelajaran ini belum dibuka oleh admin.');
    if (id !== 0) return setNotice('Isi pelajaran ini belum tersedia. Unggah PDF agar materi tidak dibuat berdasarkan asumsi.');
    setClassroom(true);
  }
  function exportProgress() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ completed })], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = 'ins-progress.json'; a.click(); URL.revokeObjectURL(url);
  }
  if (classroom) return <Classroom onBack={() => setClassroom(false)} complete={completed.includes(0)} status={mySub?.status} feedback={mySub?.feedback} onSubmit={code => { update(d => { d.submissions.push({ id: uid(), username: user.username, materialId: 0, code, at: Date.now(), status: 'menunggu' }); }); setNotice('Jawaban dikirim. Admin akan memeriksa dan menilai.'); setClassroom(false); }} />;
  return (
    <div className={`min-h-screen overflow-x-hidden font-sans text-[#f5f6fc] ${theme ? 'bg-[#222b40]' : 'bg-[#2c3041]'}`}>
      {drawer && <button aria-label="Tutup navigasi" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setDrawer(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[236px] flex-col bg-[#323b53] px-5 py-8 transition-transform lg:translate-x-0 ${drawer ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-12 px-4"><Logo /></div>
        <p className="mb-3 px-4 text-xs font-bold tracking-[.16em] text-slate-300">RUANG BELAJARMU</p>
        <nav className="space-y-2">{nav.map(item => <button key={item.name} onClick={() => navigate(item.name)} className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-4 text-left text-sm font-semibold transition hover:bg-[#29344e] focus-visible:ring-2 ${page === item.name ? 'bg-[#26334f] text-[#9abaff]' : 'text-slate-200'}`}><Icon name={item.icon} />{item.name}{page === item.name && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#82a7ff]" />}</button>)}</nav>
        <div className="mt-auto space-y-2 pt-14">
          <div className="mb-6 rounded-xl border border-[#53617b] bg-[#38435d] p-4"><span className="text-2xl">✦</span><p className="mt-2 text-sm font-bold">Sedikit setiap hari,<br />hebat di masa depan.</p><p className="mt-2 text-xs leading-5 text-slate-300">Lanjutkan perjalanan Python-mu!</p></div>
          {[{ name: 'Obrolan Kursus', icon: 'chat' as IconName }, { name: 'Pengaturan', icon: 'settings' as IconName }].map(item => <button key={item.name} className={`${button} flex w-full items-center gap-3 text-sm text-slate-200`} onClick={() => navigate(item.name)}><Icon name={item.icon} />{item.name}</button>)}
          <div className="mt-3 flex items-center justify-between border-t border-[#4c5770] px-4 pt-5 text-sm text-slate-300"><span className="flex items-center gap-3"><Icon name="moon" />Tema gelap</span><button aria-label="Ganti variasi tema gelap" aria-pressed={theme} onClick={() => setTheme(!theme)} className="flex min-h-11 w-12 items-center"><span className={`flex h-6 w-11 items-center rounded-full bg-[#5685f6] px-1 ${theme ? 'justify-start' : 'justify-end'}`}><span className="h-4 w-4 rounded-full bg-white" /></span></button></div>
        </div>
      </aside>
      <div className="min-w-0 lg:ml-[236px]">
        <header className="flex h-[88px] items-center justify-between border-b border-[#41485d] px-5 md:px-9">
          <div className="flex items-center gap-3"><button className={`${button} lg:hidden`} aria-label="Buka navigasi" onClick={() => setDrawer(true)}><Icon name="menu" /></button><span className="text-sm text-slate-300">Akademi <span className="mx-3 text-slate-300">/</span><span className="text-white">{page}</span></span></div>
          <div className="flex items-center gap-1 md:gap-4">
            <span className="mr-2 hidden items-center gap-2 text-sm font-bold text-[#c4ef70] md:flex"><Icon name="diamond" />{xp} XP</span>
            <button className={`${button} flex items-center gap-2 text-sm`} onClick={() => { setLanguage(language === 'ID' ? 'EN' : 'ID'); setNotice('Konten pembelajaran saat ini tersedia dalam Bahasa Indonesia.'); }}><Icon name="globe" /><span className="hidden md:inline">{language}</span></button>
            <button className={`${button} hidden md:block`} aria-label="Informasi platform" onClick={() => setNotice('inS Academy · Preview pembelajaran lokal. Kurikulum lengkap menunggu PDF asli.')}><Icon name="info" /></button>
            <button className={button} aria-label="Pengumuman" onClick={() => navigate('Pengumuman')}><Icon name="bell" /></button>
            <div className="relative" ref={dropdown}><button aria-label="Menu profil" aria-expanded={profile} onClick={() => setProfile(!profile)} className="flex min-h-11 items-center gap-2 rounded-xl px-1 focus-visible:ring-2"><Avatar user={user} size={40} /><Icon name="chevron" className="h-4 w-4" /></button>
              {profile && <div className="absolute right-0 top-14 z-30 w-56 rounded-2xl border border-[#586b92] bg-[#35415f] p-2 shadow-xl"><p className="border-b border-[#586b92] p-3 font-bold">{user.name} <span className="block text-xs font-normal text-slate-300">@{user.username}</span></p>{['Profil', 'HUB', 'Prestasi Saya'].map(s => <button key={s} className={`${button} w-full text-left text-sm hover:bg-[#455375]`} onClick={() => navigate(s)}>{s}</button>)}<button className={`${button} w-full border-t border-[#586b92] text-left text-pink-200`} onClick={onLogout}>Keluar</button></div>}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-5 py-7 md:px-9 md:py-8">
          {page !== 'Beranda' && <div className="mb-7 flex items-end justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-wider text-slate-300"><span className="h-1.5 w-1.5 rounded-full bg-[#b8ff72]" />LET’S KEEP LEARNING</div><h1 className="text-3xl font-extrabold tracking-tight">{page}</h1><p className="mt-2 text-sm text-slate-300">Langkah kecil hari ini, jadi developer hebat esok hari.</p></div><button onClick={() => { setSelectedCourse(!selectedCourse); setPage('Kursus Saya'); }} className={`${button} hidden items-center gap-2 border border-[#59627b] text-sm md:flex`}><Icon name="grid" />Jelajahi kursus</button></div>}
          {page === 'Beranda' && <Landing embedded onRegister={() => navigate('Kursus Saya')} onStart={() => navigate('Kursus Saya')} />}
          {page === 'Kursus Saya' && <>
            {selectedCourse ? <div className="mb-6 grid gap-4 md:grid-cols-2">{curriculum.map((c, i) => <button key={c.name} onClick={() => { setLevel(i); setModule(0); setSelectedCourse(false); }} className="rounded-2xl border border-[#586b92] bg-[#35415f] p-6 text-left"><span className="text-xs text-blue-200">LEVEL {i + 1}</span><h2 className="mt-2 text-xl font-bold">{c.name}</h2><p className="mt-3 text-sm text-slate-300">12 bab · {i === 0 ? 'Mulai perjalananmu' : 'Pratinjau struktur kurikulum'}</p></button>)}</div> : null}
            <section className="relative isolate overflow-hidden rounded-[22px] border border-[#54678f] bg-gradient-to-r from-[#364b83] via-[#334b86] to-[#354c8e] p-7 md:p-8">
              <div className="absolute -right-28 -top-40 -z-10 h-[550px] w-[550px] rounded-full border-[65px] border-[#4d66a4]/40" />
              <div className="relative z-10 max-w-lg"><div className="mb-4 flex flex-wrap items-center gap-3"><span className="rounded-md bg-[#526ca2] px-2.5 py-1 text-xs font-bold tracking-wider">LEVEL {level === 3 ? 'PRO' : level + 1}</span><span className="flex items-center gap-1.5 rounded-full bg-[#243e49] px-3 py-1 text-xs font-semibold text-[#c3f3a3]"><span className="h-1.5 w-1.5 rounded-full bg-[#b8ff72]" />{completed.length ? 'Sedang dipelajari' : 'Siap dipelajari'}</span></div>
                <h2 className="text-3xl font-extrabold tracking-tight md:text-[38px]">{curriculum[level].name}</h2><p className="mt-3 max-w-sm text-sm leading-6 text-slate-200">Mulai dari nol. Bangun logika, tulis kode pertamamu,<br className="hidden md:block" /> dan wujudkan idemu dengan Python.</p>
                <div className="mt-6 flex flex-wrap gap-3"><button className={`${button} flex items-center gap-2 bg-[#ef62b4] font-bold text-[#30172b]`} onClick={() => level === 0 ? openLesson(0) : setNotice('Materi level ini menunggu PDF kurikulum asli.')}><Icon name="play" className="h-4 w-4" />{completed.includes(0) ? 'Buka pembelajaran' : 'Mulai belajar'}<Icon name="right" className="h-4 w-4" /></button><button className={`${button} flex items-center gap-2 border border-[#8194be] text-sm`} onClick={() => navigate('Sertifikat')}><Icon name="award" />Sertifikat</button></div>
                <div className="mt-7 flex items-center gap-5 text-xs text-slate-200"><span className="flex items-center gap-2"><Icon name="book" className="h-4 w-4" />12 bab pembelajaran</span><span className="h-3 border-r border-[#8395ba]" /><span className="flex items-center gap-2"><Icon name="code" className="h-4 w-4" />5 proyek akhir</span></div>
              </div><div className="absolute -right-3 top-3 hidden h-[300px] w-[36%] xl:block"><PythonArt /></div>
            </section>
            <div className="my-5 flex flex-wrap items-center gap-4 rounded-xl border border-[#49536e] bg-[#323a50] px-5 py-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#475169] text-[#c7ed88]"><Icon name="chart" /></span><div className="min-w-0 flex-1"><div className="mb-2 flex justify-between gap-3 text-sm"><span className="font-semibold">Perjalanan belajarmu</span><span className="text-slate-300">{completed.length} / {total} bab <span className="ml-2 font-bold text-white">{progress}%</span></span></div><div className="h-1.5 rounded-full bg-[#4b546b]"><div className="h-full rounded-full bg-[#8ba5ff] transition-all" style={{ width: `${progress}%` }} /></div></div><div className="ml-auto flex items-center gap-2 border-l border-[#515b73] pl-5 text-sm"><Icon name="award" className="h-6 w-6 text-[#f3d277]" /><span>Level <strong>Explorer</strong><span className="block text-xs text-slate-300">{xp} XP terkumpul</span></span></div></div>
            <div className="mb-4 mt-8 flex items-center justify-between"><h2 className="text-xl font-bold">Materi kursus</h2><span className="text-sm text-slate-300">{moduleCount} modul · {mats.length} bab</span></div>
            <div className="mb-6 flex items-center gap-3"><button aria-label="Modul sebelumnya" className={`${button} border border-[#56617c] px-3`} onClick={() => { setModule(Math.max(0, module - 1)); setExpanded(null); }}><Icon name="left" /></button><div role="tablist" aria-label="Modul kursus" className="flex min-w-0 flex-1 gap-3 overflow-x-auto pb-1">{Array.from({ length: moduleCount }, (_, m) => {
              const unlocked = modOpen(m); const finished = mats.slice(m * 3, m * 3 + 3).every(x => completed.includes(x.id)) && mats.length > 0;
              return <button key={m} role="tab" aria-selected={module === m} aria-disabled={!unlocked} onClick={() => { if (!unlocked) return setNotice('Modul ini belum dibuka oleh admin.'); setModule(m); setExpanded(null); }} className={`${button} flex min-w-[160px] flex-1 items-center justify-between gap-5 border px-5 py-4 text-sm font-bold ${module === m ? 'border-[#8ba9ff] bg-[#5685f6] text-[#101f42]' : 'border-[#4a5878] bg-[#35415f] text-slate-200'}`}>Modul {m + 1}<Icon name={!unlocked ? 'lock' : finished ? 'check' : 'book'} className={`h-4 w-4 ${finished && module !== m ? 'text-[#b8ff72]' : ''}`} /></button>;
            })}</div><button aria-label="Modul berikutnya" className={`${button} border border-[#56617c] px-3`} onClick={() => { const n = Math.min(moduleCount - 1, module + 1); if (n === module) return; if (!modOpen(n)) return setNotice('Modul berikutnya belum dibuka oleh admin.'); setModule(n); setExpanded(null); }}><Icon name="right" /></button></div>
            <div className="space-y-4">{!modOpen(module) && <p className="rounded-xl border border-[#586b92] bg-[#35415f] p-5 text-sm text-slate-200"><Icon name="lock" className="mb-2 h-5 w-5" />Modul ini terkunci. Admin yang menentukan kapan modul dibuka.</p>}{modOpen(module) && mats.slice(module * 3, module * 3 + 3).map((mat, index) => {
              const id = mat.id; const title = mat.title; const open = expanded === id; const done = completed.includes(id); const locked = !mat.open;
              return <section key={id} className={`overflow-hidden rounded-2xl border ${open ? 'border-[#7286ba]' : 'border-[#4b5875]'} bg-[#343e58]`}>
                <button aria-expanded={open} className="flex min-h-[92px] w-full items-center gap-4 px-5 text-left focus-visible:ring-2 md:px-6" onClick={() => locked ? setNotice('Pelajaran ini belum dibuka oleh admin.') : setExpanded(open ? null : id)}><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold ${done ? 'bg-[#45593c] text-[#c2f386]' : open ? 'bg-[#526da6] text-white' : 'bg-[#414c65] text-slate-200'}`}>{done ? <Icon name="check" /> : String(module * 3 + index + 1).padStart(2, '0')}</span><span className="min-w-0 flex-1"><span className="text-base font-bold">{title}</span><span className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-300"><span>{id === 0 ? 'Pelajaran interaktif' : 'Menunggu materi PDF'}</span><span>1 pekerjaan rumah</span><span className="flex items-center gap-1"><Icon name="diamond" className="h-3.5 w-3.5" />{db.missions[0]?.xp ?? 100} XP</span></span></span>{locked && <Icon name="lock" className="h-4 w-4 text-slate-300" />}<Icon name="chevron" className={`h-5 w-5 transition-transform ${open ? 'rotate-180' : ''}`} /></button>
                {open && <div className="space-y-4 border-t border-[#4b5875] px-4 pb-5 pt-4 md:px-6">
                  <button className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-[#586888] bg-[#3d4966] px-4 text-left" onClick={() => openLesson(id)}><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#566ea1]"><Icon name="play" className="h-4 w-4" /></span><span className="flex-1 text-sm font-semibold">{id === 0 ? 'Mengenal Python & program pertamamu' : 'Materi pembelajaran'}<span className="mt-1 block text-xs font-normal text-slate-300">{id === 0 ? 'Baca materi · Coba kode · Evaluasi' : 'Konten belum diterbitkan'}</span></span><Icon name="right" /></button>
                  <div className="grid gap-4 xl:grid-cols-2">{[{ homework: true, name: 'Pekerjaan Rumah', task: 'Sapa dunia dengan Python', icon: 'briefcase' as IconName }, { homework: false, name: 'Tugas di Kelas', task: 'Program pertamaku', icon: 'code' as IconName }].map(task => <div key={task.name} className={`rounded-xl border p-4 ${task.homework ? 'border-[#815275] bg-[#573d59]' : 'border-[#506487] bg-[#3a4b6c]'}`}><h3 className="mb-3 flex items-center gap-2 text-sm font-bold"><Icon name={task.icon} className={`h-4 w-4 ${task.homework ? 'text-pink-200' : 'text-blue-200'}`} />{task.name}<span className="ml-auto text-xs font-normal text-slate-200">{done ? '1' : '0'}/1</span></h3><button onClick={() => id === 0 ? openLesson(id) : setNotice('Aktivitas ini menunggu kurikulum PDF asli.')} className={`flex min-h-14 w-full items-center gap-3 rounded-lg px-3 text-left text-sm ${task.homework ? 'bg-[#694a6a]' : 'bg-[#465a7e]'}`}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#a8afc2] text-xs">{done ? <Icon name="check" className="h-4 w-4 text-[#c6f7a1]" /> : '1'}</span><span className="flex-1">{id === 0 ? task.task : 'Segera tersedia'}{id === 0 && !done && mySub?.status === 'menunggu' && <span className="block text-xs text-[#f3d277]">Menunggu nilai admin</span>}</span><span className="flex items-center gap-1 text-xs text-slate-200"><Icon name="diamond" className="h-3.5 w-3.5" />50</span></button></div>)}</div>
                </div>}
              </section>;
            })}{modOpen(module) && mats.length === 0 && <p className="text-sm text-slate-300">Belum ada materi terbit pada level ini.</p>}</div>
            <p className="mt-6 flex items-start gap-2 text-xs leading-5 text-slate-300"><Icon name="info" className="mt-0.5 h-4 w-4" />Pratinjau lokal · Materi lengkap dan rekaman kelas menunggu dokumen kurikulum asli.</p>
          </>}
          {!['Kursus Saya', 'Beranda'].includes(page) && <section className="rounded-2xl border border-[#53617e] bg-[#35415f] p-6 md:p-8">
            {page === 'HUB' && <HubPage user={user} go={navigate} />}
            {page === 'Quiz Center' && <QuizCenter user={user} />}
            {page === 'Pengumuman' && <AnnouncementsPage user={user} />}
            {page === 'Profil' && <ProfilePage user={user} />}
            {page === 'Prestasi Saya' && <AchievementsPage user={user} />}
            {page === 'Python Playground' && <><h2 className="text-xl font-bold">Python di browser</h2><p className="my-4 text-slate-300">Buka halaman Beranda untuk mencoba kode, atau masuk ke pelajaran pertama untuk workspace lengkap.</p><button className={`${button} bg-[#81a6ff] text-slate-950`} onClick={() => openLesson(0)}>Buka workspace</button></>}
            {page === 'Learning Roadmap' && <div className="space-y-5">{curriculum.map((c, i) => <div key={c.name} className="rounded-xl border border-[#617391] p-5"><h2 className="font-bold">Level {i + 1} · {c.name}</h2><p className="mt-2 text-sm leading-7 text-slate-300">{c.chapters.join(' → ')}</p></div>)}</div>}
            {page === 'Syntax Library' && <><h2 className="text-xl font-bold">Python: langkah pertama</h2><pre className="my-5 overflow-auto rounded-xl bg-[#242b40] p-5 text-blue-200">{'# Menampilkan teks\nprint("Hello, World!")\n\n# Komentar diawali tanda pagar'}</pre><p className="text-sm text-slate-300">print() menampilkan nilai ke output. Teks ditulis di antara tanda kutip.</p></>}
            {page === 'Project Gallery' && <><h2 className="text-xl font-bold">Proyek Foundation</h2><div className="mt-5 grid gap-3 md:grid-cols-2">{['Calculator', 'Number Guessing Game', 'Temperature Converter', 'Simple Cashier', 'Student Grading System'].map(s => <div key={s} className="rounded-xl border border-[#617391] p-5"><Icon name="code" /><h3 className="mt-3 font-bold">{s}</h3><p className="mt-2 text-sm text-slate-300">Brief proyek menunggu dokumen kurikulum.</p></div>)}</div></>}
            {['Laporan Progres', 'Sertifikat'].includes(page) && <><span className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#4c5c81] text-[#c9ef91]"><Icon name="award" className="h-9 w-9" /></span><h2 className="text-2xl font-bold">{page === 'Sertifikat' ? 'Sertifikat perjalananmu' : 'Setiap langkah berarti'}</h2><p className="my-4 text-slate-300">{completed.length} bab selesai · {xp} XP · {progress}% seluruh kurikulum</p><div className="rounded-xl border border-[#657798] p-5"><h3 className="font-bold">{completed.includes(0) ? '✓ First Code — terbuka' : 'First Code — belum terbuka'}</h3><p className="mt-2 text-sm text-slate-300">Selesaikan latihan Python pertama; admin akan memeriksa dan menilai.</p></div>{page === 'Sertifikat' && <p className="mt-5 text-sm text-slate-300">Sertifikat lokal belum tersedia. Persyaratan: selesaikan 12 bab dan ujian level. Bukan sertifikasi profesional resmi.</p>}<button className={`${button} mt-5 bg-[#82a7ff] text-slate-950`} onClick={() => openLesson(0)}>Lanjutkan belajar</button></>}
            {page === 'Obrolan Kursus' && <><h2 className="text-xl font-bold">Catatan obrolan lokal</h2><p className="mt-2 text-sm text-slate-300">Pesan hanya tersimpan selama sesi ini. Belum terhubung dengan pengajar atau siswa lain.</p><div aria-live="polite" className="my-5 space-y-3">{chat.map((s, i) => <p key={i} className="rounded-xl bg-[#465779] p-4 text-sm">{s}</p>)}</div><form className="flex gap-3" onSubmit={e => { e.preventDefault(); if (message.trim()) { setChat([...chat, `${new Date().toLocaleTimeString('id-ID')} · ${message}`]); setMessage(''); } }}><input aria-label="Tulis catatan" value={message} onChange={e => setMessage(e.target.value)} className="min-h-12 min-w-0 flex-1 rounded-xl bg-[#26334f] px-4" placeholder="Tulis catatan belajarmu..." /><button className={`${button} bg-[#82a7ff] text-slate-950`}>Kirim</button></form></>}
            {page === 'Pengaturan' && <><h2 className="text-xl font-bold">Data pembelajaran lokal</h2><p className="my-4 text-sm text-slate-300">Progres disimpan pada browser ini, bukan di server. Ekspor untuk membuat cadangan.</p><div className="flex flex-wrap gap-3"><button className={`${button} bg-[#4c6598]`} onClick={exportProgress}>Ekspor progres</button><button className={`${button} border border-[#7b8fb8]`} onClick={() => importInput.current?.click()}>Impor progres</button><button className={`${button} border border-pink-300 text-pink-200`} onClick={() => { if (confirm('Hapus seluruh progres lokal? Tindakan ini tidak dapat dibatalkan.')) update(d => { const u = d.users.find(x => x.username === user.username); if (u) { u.completed = []; u.xp = 0; u.answeredOk = []; } }); }}>Reset progres</button></div><input ref={importInput} type="file" accept=".json" className="hidden" onChange={async e => { try { const file = e.target.files?.[0]; if (!file) return; const data = JSON.parse(await file.text()); const ids = db.materials.map(m => m.id); if (!Array.isArray(data.completed) || data.completed.some((n: unknown) => !ids.includes(n as number))) throw Error(); update(d => { const u = d.users.find(x => x.username === user.username); if (u) u.completed = [...new Set<number>(data.completed)]; }); setNotice('Progres berhasil diimpor.'); } catch { setNotice('File tidak valid atau berisi pelajaran yang tidak dikenal.'); } }} /></>}
          </section>}
          <footer className="mt-10 flex flex-wrap justify-between gap-3 border-t border-[#424c64] pt-5 text-xs text-slate-300"><span>© {new Date().getFullYear()} inS Python Academy</span><span>From Zero to Professional Python Developer.</span></footer>
        </main>
      </div>
      {notice && <div role="status" className="fixed bottom-6 left-5 right-5 z-50 ml-auto max-w-md rounded-xl border border-[#8798bd] bg-[#405174] p-4 text-sm shadow-2xl">{notice}</div>}
      <button aria-label="Bantuan belajar" className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full border border-[#aac0ff] bg-[#5685f6] text-[#132345] shadow-xl hover:brightness-110 focus-visible:ring-2" onClick={() => setNotice('Butuh bantuan? Buka pelajaran pertama dan gunakan petunjuk bertahap di classroom.')}><Icon name="chat" className="h-6 w-6" /></button>
    </div>
  );
}
function Logo() { return <div><span className="text-[38px] font-black italic leading-none tracking-[-3px]">in<span className="text-[#8ba9ff]">S</span><span className="ml-1 text-[#f07cbd]">.</span></span><span className="mt-1 block text-xs font-bold tracking-[.12em] text-slate-200">PYTHON ACADEMY</span></div>; }
