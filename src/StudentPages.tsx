import { useState } from 'react';
import { Icon } from './components';
import { roomQuestions, update, useDB, uid, type Room, type User } from './store';
import { Avatar, Empty, Field, borders, btn, card, fileToAvatar, fmt, gradeLabel, ghost, input, pink, primary } from './ui';
import { runPython } from './python';

export function HubPage({ user, go }: { user: User; go: (p: string) => void }) {
  const db = useDB();
  const [f, setF] = useState({ title: '', desc: '', code: '' }); const [msg, setMsg] = useState('');
  const published = db.projects.filter(p => p.published); const mine = db.projects.filter(p => p.username === user.username && !p.published);
  return <div className="space-y-6">
    <div><h2 className="text-2xl font-bold">Project terpublikasi</h2><p className="mt-1 text-sm text-slate-300">Karya siswa yang sudah disetujui admin untuk dipamerkan.</p></div>
    {published.length === 0 ? <Empty icon="code" title="Belum ada project terpublikasi" text="Ajukan project-mu di bawah. Admin akan meninjau lalu mempublikasikannya." /> :
      <div className="grid gap-4 lg:grid-cols-2">{published.map(p => { const o = db.users.find(u => u.username === p.username); return <article key={p.id} className={`${card} p-5`}><div className="flex items-center gap-3">{o && <Avatar user={o} size={36} />}<div><h3 className="font-bold">{p.title}</h3><p className="text-xs text-slate-300">{o?.name ?? p.username} · {fmt(p.at)}</p></div></div><p className="mt-3 text-sm text-slate-200">{p.desc}</p><pre className="mt-3 max-h-40 overflow-auto rounded-xl bg-[#242b40] p-3 font-mono text-xs text-blue-200">{p.code}</pre></article>; })}</div>}
    <form className={`${card} p-5`} onSubmit={e => { e.preventDefault(); if (!f.title.trim() || !f.code.trim()) return setMsg('Judul dan kode wajib diisi.'); update(d => { d.projects.push({ id: uid(), username: user.username, ...f, published: false, at: Date.now() }); }); setF({ title: '', desc: '', code: '' }); setMsg('Project terkirim dan menunggu peninjauan admin.'); }}>
      <h3 className="mb-4 font-bold">Ajukan project</h3><Field label="Judul"><input className={input} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field><Field label="Deskripsi"><input className={input} value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} /></Field><Field label="Kode Python"><textarea rows={5} className={`${input} py-2 font-mono`} value={f.code} onChange={e => setF({ ...f, code: e.target.value })} /></Field>
      <button className={pink}>Kirim untuk ditinjau</button>{msg && <p role="status" className="mt-3 text-sm text-slate-200">{msg}</p>}{mine.length > 0 && <p className="mt-3 text-xs text-slate-300">Menunggu tinjauan: {mine.map(p => p.title).join(', ')}</p>}</form>
    <div><h3 className="mb-3 font-bold">Menu lainnya</h3><div className="grid gap-3 sm:grid-cols-3">{['Python Playground', 'Quiz Center', 'Learning Roadmap', 'Project Gallery', 'Syntax Library', 'Laporan Progres'].map(s => <button key={s} className={`${btn} min-h-16 border border-[#63769c] bg-[#3d4e72] text-left`} onClick={() => go(s)}>{s} →</button>)}</div></div>
  </div>;
}

export function QuizCenter({ user }: { user: User }) {
  const db = useDB();
  const [room, setRoom] = useState<Room | null>(null); const [ans, setAns] = useState<Record<number, string>>({});
  const [res, setRes] = useState<{ score: number; rows: { id: number; ok: boolean }[]; gained: number } | null>(null); const [busy, setBusy] = useState(false);
  const qs = room ? roomQuestions(db, room) : [];
  async function submit() {
    if (!room) return; setBusy(true);
    const rows: { id: number; ok: boolean }[] = [];
    for (const q of qs) {
      let ok = false;
      if (q.type === 'pilihan') ok = ans[q.id] === q.answer;
      else if (ans[q.id]?.trim()) { const r = await runPython(ans[q.id]); ok = !r.error && r.output.trim() === q.answer.trim(); }
      rows.push({ id: q.id, ok });
    }
    const score = Math.round(rows.filter(r => r.ok).length / Math.max(1, rows.length) * 100);
    let gained = 0;
    update(d => { const u = d.users.find(x => x.username === user.username); if (!u) return; rows.forEach(r => { const q = qs.find(x => x.id === r.id)!; if (r.ok && !u.answeredOk.includes(q.id)) { u.answeredOk.push(q.id); u.xp += q.xp; gained += q.xp; } }); u.scores.push({ room: room.name, score, at: Date.now() }); });
    setRes({ score, rows, gained }); setBusy(false);
  }
  if (!room) return <div><h2 className="text-2xl font-bold">Quiz Center</h2><p className="mb-5 mt-1 text-sm text-slate-300">Pilih room kuis yang dibuat admin.</p>
    {db.rooms.length === 0 ? <Empty icon="code" title="Belum ada room kuis" text="Admin belum membuat room kuis." /> : <div className="grid gap-4 md:grid-cols-2">{db.rooms.map(r => { const n = roomQuestions(db, r).length; const best = Math.max(-1, ...user.scores.filter(s => s.room === r.name).map(s => s.score)); return <div key={r.id} className={`${card} p-5`}><h3 className="font-bold">{r.name}</h3><p className="mt-2 text-sm text-slate-300">{n} soal{best >= 0 && ` · nilai terbaik ${best} (${gradeLabel(best)})`}</p><button disabled={n === 0} className={`${primary} mt-4`} onClick={() => { setRoom(r); setAns({}); setRes(null); }}>{n ? 'Mulai kuis' : 'Belum ada soal'}</button></div>; })}</div>}
    {user.scores.length > 0 && <div className={`${card} mt-6 p-5`}><h3 className="mb-3 font-bold">Riwayat nilai</h3>{[...user.scores].reverse().slice(0, 8).map((s, i) => <p key={i} className="flex justify-between border-b border-[#4b5875] py-2 text-sm"><span>{s.room} · {fmt(s.at)}</span><span>{s.score} · {gradeLabel(s.score)}</span></p>)}</div>}</div>;
  return <div className="space-y-4"><button className={ghost} onClick={() => setRoom(null)}>← Semua room</button><h2 className="text-2xl font-bold">{room.name}</h2>
    {res && <div role="status" className={`${card} p-5`}><p className="text-3xl font-extrabold">{res.score} <span className="text-base font-semibold text-[#c4ee8f]">{gradeLabel(res.score)}</span></p><p className="mt-1 text-sm text-slate-300">{res.gained > 0 ? `+${res.gained} XP` : 'Tidak ada XP baru (XP hanya diberikan sekali per soal).'}</p></div>}
    {qs.map((q, i) => { const r = res?.rows.find(x => x.id === q.id); return <div key={q.id} className={`${card} p-5`}><p className="mb-1 text-xs text-slate-300">Soal {i + 1} · {q.xp} XP</p><p className="mb-3 font-semibold">{q.text}</p>
      {q.type === 'pilihan' ? <div className="space-y-2">{q.options.map((o, oi) => <label key={oi} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-[#586b92] px-3 text-sm"><input type="radio" disabled={!!res} name={`q${q.id}`} checked={ans[q.id] === String(oi)} onChange={() => setAns({ ...ans, [q.id]: String(oi) })} />{o}</label>)}</div>
        : <textarea aria-label="Jawaban kode" disabled={!!res} rows={4} spellCheck={false} className={`${input} py-2 font-mono`} value={ans[q.id] ?? ''} onChange={e => setAns({ ...ans, [q.id]: e.target.value })} />}
      {r && <p className={`mt-3 text-sm ${r.ok ? 'text-[#c4ee8f]' : 'text-pink-200'}`}>{r.ok ? 'Benar.' : 'Belum tepat.'} {q.explanation}</p>}</div>; })}
    {!res ? <button disabled={busy} className={pink} onClick={submit}>{busy ? 'Menilai…' : 'Kumpulkan & nilai otomatis'}</button> : <button className={primary} onClick={() => { setAns({}); setRes(null); }}>Coba lagi</button>}</div>;
}

export function AchievementsPage({ user }: { user: User }) {
  const db = useDB();
  return <div><h2 className="text-2xl font-bold">Prestasi Saya</h2><p className="mb-5 mt-1 text-sm text-slate-300">{user.xp} XP · {user.completed.length} pelajaran selesai</p>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{db.badges.map(b => { const ok = user.xp >= b.minXp; return <div key={b.id} className={`rounded-2xl border p-5 ${ok ? 'border-[#b8ff72]/50 bg-[#3b4f4a]' : 'border-[#4b5875] bg-[#35415f] opacity-80'}`}><Icon name={ok ? 'award' : 'lock'} className={`h-8 w-8 ${ok ? 'text-[#c4ee8f]' : 'text-slate-300'}`} /><h3 className="mt-3 font-bold">{b.name}</h3><p className="text-sm text-slate-300">{b.desc}</p><p className="mt-2 text-xs">{ok ? 'Terbuka' : `Butuh ${b.minXp - user.xp} XP lagi`}</p></div>; })}</div></div>;
}

export function AnnouncementsPage({ user }: { user: User }) {
  const db = useDB(); const list = db.announcements.filter(a => a.target === 'all' || a.target === user.level).sort((a, b) => b.at - a.at);
  return <div><h2 className="mb-5 text-2xl font-bold">Pengumuman</h2>{list.length === 0 ? <Empty icon="megaphone" title="Belum ada pengumuman" /> : <div className="space-y-3">{list.map(a => <div key={a.id} className={`${card} p-5`}><h3 className="font-bold">{a.title}</h3><p className="mt-2 text-sm text-slate-200">{a.body}</p><p className="mt-2 text-xs text-slate-300">{fmt(a.at)}</p></div>)}</div>}</div>;
}

export function ProfilePage({ user }: { user: User }) {
  const db = useDB();
  const [f, setF] = useState({ name: user.name, bio: user.bio, avatar: user.avatar, border: user.border }); const [msg, setMsg] = useState('');
  const earned = db.badges.filter(b => user.xp >= b.minXp);
  return <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
    <div className={`${card} p-6 text-center`}><div className="inline-block rounded-full p-1.5" style={{ boxShadow: `0 0 0 3px ${f.border}` }}><Avatar user={f} size={112} /></div><h2 className="mt-4 text-xl font-bold">{f.name}</h2><p className="text-sm text-slate-300">@{user.username}</p><p className="mt-2 text-sm text-slate-200">{f.bio || 'Belum ada deskripsi.'}</p>
      <p className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold text-[#c4ef70]" style={{ borderColor: f.border }}><Icon name="diamond" className="h-4 w-4" />{user.xp} XP</p>
      <div className="mt-5 text-left"><p className="mb-2 text-xs font-bold tracking-wider text-slate-300">PENCAPAIAN</p>{earned.length === 0 ? <p className="text-sm text-slate-300">Belum ada lencana. Kumpulkan XP dari pelajaran yang dinilai admin.</p> : <div className="flex flex-wrap gap-2">{earned.map(b => <span key={b.id} className="flex items-center gap-1 rounded-full bg-[#40527d] px-3 py-1 text-xs"><Icon name="award" className="h-3.5 w-3.5 text-[#f3d277]" />{b.name}</span>)}</div>}</div></div>
    <form className={`${card} p-6`} onSubmit={e => { e.preventDefault(); if (!f.name.trim()) return setMsg('Nama wajib diisi.'); update(d => { const u = d.users.find(x => x.username === user.username); if (u) Object.assign(u, { ...f, name: f.name.trim() }); }); setMsg('Profil disimpan.'); }}>
      <h3 className="mb-4 text-lg font-bold">Atur profil</h3>
      <Field label="Foto profil"><div className="flex flex-wrap gap-3"><label className={`${ghost} inline-flex cursor-pointer items-center gap-2`}><Icon name="upload" className="h-4 w-4" />Unggah foto<input type="file" accept="image/*" className="sr-only" onChange={async e => { try { const file = e.target.files?.[0]; if (file) setF({ ...f, avatar: await fileToAvatar(file) }); } catch (er) { setMsg((er as Error).message); } }} /></label>{f.avatar && <button type="button" className={ghost} onClick={() => setF({ ...f, avatar: '' })}>Hapus foto</button>}</div></Field>
      <Field label="Nama"><input className={input} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
      <Field label="Deskripsi"><textarea rows={3} maxLength={200} className={`${input} py-2`} value={f.bio} onChange={e => setF({ ...f, bio: e.target.value })} /></Field>
      <Field label="Border poin XP"><div className="flex flex-wrap gap-2">{Object.entries(borders).map(([n, c]) => <button type="button" key={n} aria-pressed={f.border === c} onClick={() => setF({ ...f, border: c })} className={`${btn} flex items-center gap-2 border ${f.border === c ? 'border-white' : 'border-[#586b92]'}`}><span className="h-4 w-4 rounded-full" style={{ background: c }} />{n}</button>)}</div></Field>
      <button className={primary}>Simpan profil</button>{msg && <p role="status" className="mt-3 text-sm text-slate-200">{msg}</p>}</form></div>;
}
