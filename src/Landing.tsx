import { useState } from 'react';
import { curriculum, Icon, PythonArt } from './components';
import { newUser, uid, update, useDB } from './store';
import { Modal, btn, ghost, input, Field } from './ui';
import { runPython } from './python';

export function Brand() { return <span className="text-[34px] font-black italic leading-none tracking-[-3px]">in<span className="text-[#8ba9ff]">S</span><span className="ml-1 text-[#f07cbd]">.</span></span>; }

function TryCode() {
  const [code, setCode] = useState('nama = "Python"\nprint("Halo,", nama)');
  const [out, setOut] = useState(''); const [busy, setBusy] = useState(false);
  return <div className="overflow-hidden rounded-2xl border border-[#5b6a89] bg-[#222a3c]">
    <div className="flex items-center justify-between border-b border-[#4b5875] bg-[#35415f] px-4 py-3 text-sm font-semibold"><span>main.py</span><span className="text-xs font-normal text-slate-300">Python asli di browser</span></div>
    <textarea aria-label="Editor coba coding" spellCheck={false} value={code} onChange={e => setCode(e.target.value)} className="h-40 w-full resize-y bg-transparent p-4 font-mono text-sm leading-6 text-[#d0dffb] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#83a8ff]" />
    <div className="flex items-center gap-3 border-y border-[#4b5875] bg-[#303c55] p-3"><button disabled={busy} className={`${btn} flex items-center gap-2 bg-[#bfed8c] text-[#203019]`} onClick={async () => { setBusy(true); setOut('Memuat Python…'); const r = await runPython(code); setOut(r.error ?? (r.output || '(tanpa output)')); setBusy(false); }}><Icon name="play" className="h-4 w-4" />{busy ? 'Menjalankan…' : 'Jalankan'}</button><span className="text-xs text-slate-300">Pertama kali butuh internet untuk mengunduh Pyodide.</span></div>
    <pre aria-live="polite" className="min-h-20 whitespace-pre-wrap p-4 font-mono text-sm text-slate-200">{out || '› Hasil kode muncul di sini.'}</pre>
  </div>;
}

export function Landing({ embedded, onLogin, onRegister, onStart }: { embedded?: boolean; onLogin?: () => void; onRegister: () => void; onStart?: () => void }) {
  const [privacy, setPrivacy] = useState(false);
  const uses = [['Web & API', 'Bangun website dan layanan backend.'], ['Data & AI', 'Olah data, analisis, dan machine learning.'], ['Otomasi', 'Buat skrip yang bekerja untukmu.'], ['Game & Proyek', 'Wujudkan ide menjadi aplikasi nyata.']];
  return <div className="font-sans text-[#f5f6fc]">
    {!embedded && <nav className="sticky top-0 z-20 flex items-center justify-between border-b border-[#41485d] bg-[#2c3041]/95 px-5 py-3 backdrop-blur md:px-10"><Brand /><div className="hidden items-center gap-6 text-sm text-slate-200 md:flex">{[['coba', 'Coba Coding'], ['jalur', 'Jalur Belajar'], ['guna', 'Kegunaan'], ['sertifikat', 'Sertifikat']].map(([id, t]) => <a key={id} href={`#${id}`} className="hover:text-white">{t}</a>)}</div><div className="flex gap-2"><button className={ghost} onClick={onLogin}>Masuk</button><button className={`${btn} bg-[#ef62b4] text-[#30172b]`} onClick={onRegister}>Daftar</button></div></nav>}
    <section className="relative isolate mx-auto mt-6 max-w-6xl overflow-hidden rounded-[22px] border border-[#54678f] bg-gradient-to-r from-[#364b83] to-[#354c8e] p-8 md:p-12">
      <div className="absolute -right-28 -top-40 -z-10 h-[550px] w-[550px] rounded-full border-[65px] border-[#4d66a4]/40" />
      <div className="max-w-xl"><span className="rounded-full bg-[#243e49] px-3 py-1 text-xs font-semibold text-[#c3f3a3]">Belajar dari nol, tanpa takut</span><h1 className="mt-5 text-4xl font-extrabold tracking-tight md:text-5xl">From Zero to Professional Python Developer.</h1><p className="mt-4 text-slate-200">Belajar Python lewat pelajaran bertahap, coding langsung di browser, kuis, dan proyek yang dinilai pengajar.</p>
        <div className="mt-7 flex flex-wrap gap-3">{embedded ? <button className={`${btn} bg-[#ef62b4] text-[#30172b]`} onClick={onStart}>Lanjut belajar</button> : <button className={`${btn} bg-[#ef62b4] text-[#30172b]`} onClick={onRegister}>Daftar sekarang</button>}<a href="#coba" className={`${ghost} inline-flex items-center`}>Coba coding</a></div></div>
      <div className="absolute -right-3 top-6 hidden h-[300px] w-[34%] lg:block"><PythonArt /></div>
    </section>
    <section id="coba" className="mx-auto mt-14 max-w-6xl px-5 md:px-0"><h2 className="text-2xl font-extrabold">Coba coding langsung</h2><p className="mb-5 mt-2 text-sm text-slate-300">Ubah kodenya, tekan Jalankan, lihat hasilnya.</p><TryCode /></section>
    <section id="jalur" className="mx-auto mt-14 max-w-6xl px-5 md:px-0"><h2 className="text-2xl font-extrabold">Jalur belajar</h2><p className="mb-6 mt-2 text-sm text-slate-300">Empat level, masing-masing 12 bab.</p>
      <div className="grid gap-4 md:grid-cols-4">{curriculum.map((c, i) => <div key={c.name} className="relative rounded-2xl border border-[#7aa2ff]/60 bg-gradient-to-b from-[#2a3f78] to-[#27345c] p-5 shadow-[0_0_28px_rgba(110,160,255,.28)]"><span className="text-xs font-bold tracking-widest text-[#9fc0ff]">LEVEL {i === 3 ? 'PRO' : i + 1}</span><h3 className="mt-2 font-bold">{c.name}</h3><p className="mt-2 text-xs leading-5 text-slate-300">{c.chapters.slice(0, 3).join(' · ')} …</p>{i < 3 && <Icon name="right" className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 text-[#9fc0ff] md:block" />}</div>)}</div></section>
    <section id="guna" className="mx-auto mt-14 max-w-6xl px-5 md:px-0"><h2 className="mb-6 text-2xl font-extrabold">Python buat apa?</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{uses.map(([t, d]) => <div key={t} className="rounded-2xl border border-[#4b5875] bg-[#35415f] p-5"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#40527d] text-[#9abaff]"><Icon name="code" className="h-6 w-6" /></span><h3 className="mt-4 font-bold">{t}</h3><p className="mt-1 text-sm text-slate-300">{d}</p></div>)}</div></section>
    <section id="sertifikat" className="mx-auto mt-14 max-w-6xl px-5 md:px-0"><h2 className="mb-6 text-2xl font-extrabold">Contoh sertifikat</h2>
      <div className="mx-auto max-w-2xl rounded-2xl border-4 border-double border-[#f3d277] bg-[#fdf8e8] p-8 text-center text-[#2c3041]"><p className="text-xs font-bold tracking-[.3em]">inS PYTHON ACADEMY</p><p className="mt-5 text-3xl font-black">Sertifikat Penyelesaian</p><p className="mt-4 text-sm">diberikan kepada</p><p className="my-2 text-2xl font-bold italic">Nama Siswa</p><p className="text-sm">atas penyelesaian Level 1 — Python Foundation</p><p className="mt-5 text-xs text-slate-500">CONTOH TAMPILAN. Sertifikat internal akademi, bukan sertifikasi profesional resmi.</p></div></section>
    <section className="mx-auto mt-14 max-w-6xl px-5 md:px-0"><div className="rounded-[22px] bg-gradient-to-r from-[#ea50aa] to-[#7a5cf0] p-10 text-center md:p-14"><h2 className="text-3xl font-extrabold md:text-4xl">Siap menulis kode pertamamu?</h2><p className="mx-auto mt-3 max-w-xl text-white/90">Daftar sekarang. Akun baru akan diperiksa admin lebih dulu, lalu kamu bisa masuk setelah disetujui.</p><button className={`${btn} mt-7 !min-h-14 bg-white px-10 text-base text-[#5a1a47]`} onClick={embedded ? onStart : onRegister}>{embedded ? 'Lanjut belajar' : 'Daftar sekarang'}</button></div></section>
    <footer className="mx-auto mt-14 max-w-6xl border-t border-[#424c64] px-5 py-8 text-sm text-slate-300 md:px-0"><div className="flex flex-wrap items-center justify-between gap-5"><div><Brand /><p className="mt-2">From Zero to Professional Python Developer.</p></div>
      <div className="space-y-2"><a className="block hover:text-white" href="https://instagram.com/sainudin1227" target="_blank" rel="noreferrer">Instagram: @sainudin1227</a><a className="block hover:text-white" href="https://wa.me/6289515559477" target="_blank" rel="noreferrer">WhatsApp: 089515559477</a><button className="underline hover:text-white" onClick={() => setPrivacy(true)}>Kebijakan privasi</button></div></div></footer>
    {privacy && <Modal title="Kebijakan privasi" onClose={() => setPrivacy(false)}><p className="text-sm leading-6 text-slate-200">Versi demo ini menyimpan akun, progres, dan foto profil hanya di penyimpanan browser perangkat ini. Data tidak dikirim ke server. Kode yang kamu jalankan diproses di browser; Python (Pyodide) diunduh dari jsDelivr. Jangan memasukkan data rahasia. Kontak admin: WhatsApp 089515559477.</p></Modal>}
  </div>;
}

export function RegisterForm({ onBack }: { onBack: () => void }) {
  const db = useDB();
  const [f, setF] = useState({ name: '', username: '', password: '' }); const [err, setErr] = useState(''); const [done, setDone] = useState(false);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Nama wajib diisi.');
    if (!/^[A-Za-z0-9_]{3,20}$/.test(f.username)) return setErr('Username 3–20 karakter: huruf, angka, atau _.');
    if (f.password.length < 4) return setErr('Password minimal 4 karakter.');
    if (db.users.some(u => u.username.toLowerCase() === f.username.toLowerCase())) return setErr('Username sudah dipakai.');
    update(d => { d.users.push(newUser({ ...f, name: f.name.trim(), status: 'menunggu' })); d.notices.push({ id: uid(), text: `${f.name.trim()} (@${f.username}) mendaftar dan menunggu persetujuan.`, at: Date.now(), username: f.username }); });
    setDone(true);
  }
  return <div className="min-h-screen bg-[#2c3041] p-8 font-sans text-white"><div className="flex justify-between"><Brand /><button className={ghost} onClick={onBack}>Kembali</button></div>
    {done ? <div className="mx-auto mt-24 max-w-sm text-center"><h1 className="text-3xl font-bold">Pendaftaran terkirim</h1><p className="mt-4 text-slate-300">Admin akan memeriksa akunmu. Kamu bisa masuk setelah disetujui.</p><button className={`${btn} mt-8 bg-[#5685f6] text-[#0f1d3d]`} onClick={onBack}>Ke halaman masuk</button></div>
      : <form onSubmit={submit} className="mx-auto mt-16 max-w-sm"><h1 className="mb-8 text-center text-3xl font-bold">Buat akun</h1>
        <Field label="Nama lengkap"><input className={input} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Username"><input className={input} value={f.username} onChange={e => setF({ ...f, username: e.target.value })} /></Field>
        <Field label="Password" hint="Demo lokal: password disimpan di browser tanpa enkripsi."><input type="password" className={input} value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></Field>
        {err && <p role="alert" className="mb-3 text-sm text-pink-200">{err}</p>}
        <button className={`${btn} w-full bg-[#ec59ad] font-bold text-slate-950`}>Daftar</button></form>}
  </div>;
}
