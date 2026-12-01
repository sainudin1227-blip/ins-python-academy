import { useEffect, useRef, useState } from 'react';
import { Icon, PythonArt } from './components';

const btn = 'min-h-11 rounded-xl px-4 text-sm font-semibold transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-blue-300';
const stages = ['Introduction', 'Learning Objectives', 'Explanation', 'Visual Learning', 'Demonstration', 'Guided Practice', 'Independent Practice', 'Challenge', 'Evaluation', 'Completion'];
const content = [
  ['Halo, calon Python developer!', 'Program adalah serangkaian instruksi yang dijalankan komputer. Python memungkinkan kita menulis instruksi dengan sintaks yang mudah dibaca. Hari ini, kamu akan membuat program yang menyapa dunia.'],
  ['Apa yang akan kamu kuasai?', 'Setelah pelajaran ini, kamu dapat menjelaskan fungsi program, menggunakan print() untuk menampilkan teks, mengenali string, dan memperbaiki kesalahan tanda kutip.'],
  ['Instruksi pertamamu: print()', 'print() adalah built-in function untuk menampilkan nilai ke output. String adalah urutan karakter di antara tanda kutip. Pada print("Hello, World!"), Python membaca string lalu menampilkannya. Tanda kurung membungkus argumen fungsi.'],
  ['Dari instruksi menjadi hasil', 'Kode Python → Python runtime → Output. Komputer mengeksekusi instruksi berurutan dari atas ke bawah. Dua pemanggilan print() akan menghasilkan dua baris output.'],
  ['Perhatikan contoh ini', 'Jalankan contoh di editor. Baris pertama adalah komentar, tidak dieksekusi oleh Python. Baris kedua memanggil print(). Ubah teks di antara tanda kutip lalu jalankan lagi dan amati hasilnya.'],
  ['Coba dengan bantuan', 'Ketik print("Hello, World!") pada editor. Perhatikan pasangan tanda kurung dan tanda kutip. Python membedakan huruf besar dan kecil: Print tidak sama dengan print.'],
  ['Sekarang giliranmu', 'Tanpa menyalin contoh, buat sebuah program yang menampilkan Hello, World! persis satu kali. Kapitalisasi, spasi, dan tanda baca harus sesuai. Jalankan program untuk mengevaluasinya.'],
  ['Tantangan kecil', 'Tambahkan komentar yang menjelaskan tujuan programmu. Komentar dimulai dengan #. Jalankan kembali: apakah komentar muncul pada output? Seharusnya tidak!'],
  ['Cek pemahamanmu', 'Apa fungsi tanda kutip di dalam print("Hello, World!")? Pilih jawaban, lalu periksa. Selesaikan juga latihan kode untuk membuka tahap penyelesaian.'],
  ['Ringkasan pelajaran', 'Program berisi instruksi. print() menampilkan nilai. String ditulis dalam tanda kutip. Komentar diawali #. Kamu siap melanjutkan setelah kode dan evaluasi berhasil.'],
];
export default function Classroom({ onBack, onSubmit, complete, status, feedback: adminFeedback }: { onBack: () => void; onSubmit: (code: string) => void; complete: boolean; status?: 'menunggu' | 'dinilai' | 'revisi'; feedback?: string }) {
  const [stage, setStage] = useState(0);
  const [code, setCode] = useState('# Program pertamaku\nprint("Halo, Python!")');
  const [output, setOutput] = useState('');
  const [running, setRunning] = useState(false);
  const [runtime, setRuntime] = useState('Python dimuat saat kamu menekan Jalankan.');
  const [passed, setPassed] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [quiz, setQuiz] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [hint, setHint] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [copied, setCopied] = useState(false);
  const worker = useRef<Worker | null>(null);
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => { worker.current?.terminate(); clearTimeout(timeout.current); }, []);
  function run() {
    setRunning(true); setAttempts(a => a + 1); setOutput(''); setPassed(false); setRuntime('Memuat / menjalankan Python…');
    if (!worker.current) {
      worker.current = new Worker(new URL('./python.worker.js', import.meta.url));
      worker.current.onmessage = e => {
        clearTimeout(timeout.current); setRunning(false);
        if (e.data.error) { setOutput(e.data.error); setRuntime('Python error — periksa pesan di console.'); }
        else { setOutput(e.data.output || '(Program selesai tanpa output)'); setPassed(e.data.output.trim() === 'Hello, World!'); setRuntime('Python siap · Pyodide'); }
      };
      worker.current.onerror = () => { clearTimeout(timeout.current); setRunning(false); setRuntime('Runtime tidak tersedia.'); setOutput('Gagal memuat Python. Periksa koneksi internet dan coba lagi.'); worker.current?.terminate(); worker.current = null; };
    }
    worker.current.postMessage(code);
    timeout.current = setTimeout(() => { worker.current?.terminate(); worker.current = null; setRunning(false); setOutput('Waktu habis (60 detik). Runtime dihentikan agar halaman tetap responsif. Coba lagi.'); setRuntime('Runtime dihentikan.'); }, 60000);
  }
  return <div className="min-h-screen overflow-x-hidden bg-[#2c3041] font-sans text-[#f5f6fc]">
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-[#505b75] bg-[#323b53] px-5 py-3 md:px-8"><button className={`${btn} flex items-center gap-2`} onClick={onBack}><Icon name="left" />Kembali ke kursus</button><span className="text-sm font-bold">inS <span className="font-normal text-slate-300">/ Python Foundation</span></span><span className="rounded-full bg-[#465975] px-4 py-2 text-xs text-[#cdf49d]">{complete ? '✓ Selesai · 100 XP' : 'Level 1 · Beginner'}</span></header>
    <main className="mx-auto max-w-[1600px] p-5 md:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-2 text-sm text-blue-200">BAB 01 · INTRODUCTION TO PROGRAMMING</p><h1 className="text-2xl font-extrabold md:text-3xl">Program Python pertamamu</h1></div><p className="text-sm text-slate-300">Tahap {stage + 1} dari {stages.length}</p></div>
      <div className="mb-6 h-1.5 rounded-full bg-[#47516a]"><div className="h-full rounded-full bg-[#83a8ff] transition-all" style={{ width: `${(stage + 1) * 10}%` }} /></div>
      <nav className="mb-6 flex gap-2 overflow-x-auto pb-2" aria-label="Tahap pembelajaran">{stages.map((s, i) => <button key={s} aria-current={stage === i ? 'step' : undefined} onClick={() => setStage(i)} className={`${btn} shrink-0 border ${stage === i ? 'border-[#8eb2ff] bg-[#5685f6] text-[#122244]' : 'border-[#54617e] bg-[#35415f] text-slate-200'}`}>{i + 1}. {s}</button>)}</nav>
      <div className="grid items-start gap-5 lg:grid-cols-[.85fr_1.15fr]">
        <section className="min-w-0 rounded-2xl border border-[#566686] bg-[#35415f] p-6">
          <span className="text-xs font-bold tracking-wider text-pink-200">{stages[stage].toUpperCase()}</span><h2 className="mb-4 mt-3 text-2xl font-bold">{content[stage][0]}</h2><p className="text-sm leading-7 text-slate-200">{content[stage][1]}</p>
          {stage < 4 && <div className="my-5 h-48 rounded-xl bg-[#304779]"><PythonArt /></div>}
          {stage === 3 && <div className="my-5 flex items-center justify-between rounded-xl bg-[#26334f] p-4 text-sm"><span>Kode</span><Icon name="right" /><span>Runtime</span><Icon name="right" /><span>Output</span></div>}
          {stage >= 4 && stage < 8 && <div className="my-6 rounded-xl border border-[#6c7897] bg-[#29354e] p-4"><h3 className="mb-3 flex items-center gap-2 font-bold"><Icon name="code" />Target output</h3><code className="text-sm text-[#cfef9e]">Hello, World!</code><p className="mt-3 text-sm text-slate-300">Evaluasi memeriksa hasil eksekusi Python, bukan sekadar klik tombol.</p></div>}
          {stage === 8 && <div className="my-5 space-y-3">{['Menandai sebuah string (teks)', 'Mengulangi instruksi', 'Membuat komentar'].map((s, i) => <button key={s} aria-pressed={answer === i} onClick={() => { setAnswer(i); setFeedback(''); }} className={`${btn} w-full border p-3 text-left ${answer === i ? 'border-blue-200 bg-[#536ca0]' : 'border-[#6c7897]'}`}>{s}</button>)}<button className={`${btn} bg-[#83a8ff] text-slate-950`} onClick={() => { if (answer === null) return setFeedback('Pilih jawaban terlebih dahulu.'); setQuiz(answer === 0); setFeedback(answer === 0 ? 'Benar! Tanda kutip membatasi sebuah string.' : 'Belum tepat. Perhatikan teks yang berada di antara tanda kutip.'); }}>Periksa jawaban</button><p aria-live="polite" className="text-sm text-slate-200">{feedback}</p></div>}
          {stage === 9 && <div className="my-5 space-y-3 rounded-xl bg-[#29354e] p-5"><p className="text-sm">{passed || complete ? '✓' : '○'} Output kode sesuai target</p><p className="text-sm">{quiz || complete ? '✓' : '○'} Evaluasi pemahaman benar</p>{complete ? <p className="text-sm text-[#c4ee8f]">✓ Pelajaran selesai dan sudah dinilai admin.</p> : status === 'menunggu' ? <p className="text-sm text-[#f3d277]">Jawabanmu sudah dikirim. Menunggu pemeriksaan dan nilai dari admin.</p> : <><button disabled={!(passed && quiz)} className={`${btn} w-full bg-[#5685f6] text-[#0f1d3d] disabled:bg-[#53617a] disabled:text-slate-200`} onClick={() => onSubmit(code)}>{status === 'revisi' ? 'Kirim ulang untuk diperiksa admin' : 'Kirim ke admin untuk diperiksa'}</button>{status === 'revisi' && <p className="text-sm text-pink-200">Admin meminta revisi. {adminFeedback}</p>}</>}<p className="text-xs text-slate-300">Nilai dan XP diberikan oleh admin setelah memeriksa kodemu.</p></div>}
          <div className="mt-6 border-t border-[#60708f] pt-5"><button className={`${btn} flex items-center gap-2 border border-[#7c8dae]`} onClick={() => setHint(Math.min(hint + 1, 3))}><Icon name="info" />{hint ? 'Petunjuk selanjutnya' : 'Butuh petunjuk?'}</button>{hint > 0 && <p className="mt-3 text-sm leading-6 text-slate-200">{['', 'Gunakan fungsi print() dengan huruf kecil.', 'Masukkan teks target di dalam tanda kutip. Periksa huruf besar dan tanda baca.', attempts ? 'Solusi: print("Hello, World!"). Tanda kutip membatasi string dan tidak muncul di output.' : 'Coba jalankan kodemu setidaknya sekali sebelum melihat solusi.'][hint]}</p>}<p className="mt-3 text-xs text-slate-300">Petunjuk lokal bertahap · bukan asisten AI eksternal.</p></div>
          <div className="mt-6 flex justify-between"><button className={`${btn} border border-[#6b7b9d] disabled:cursor-not-allowed`} disabled={stage === 0} onClick={() => setStage(stage - 1)}>Kembali</button><button className={`${btn} bg-[#83a8ff] text-slate-950 disabled:cursor-not-allowed`} disabled={stage === 9} onClick={() => setStage(stage + 1)}>Lanjut →</button></div>
        </section>
        <section className="min-w-0 overflow-hidden rounded-2xl border border-[#5b6a89] bg-[#222a3c]">
          <div className="flex items-center justify-between border-b border-[#4b5875] bg-[#35415f] px-4 py-3"><span className="flex items-center gap-2 text-sm font-semibold"><Icon name="code" className="text-blue-200" />main.py</span><span className="text-xs text-slate-300">Python 3 · Browser runtime</span></div>
          <div className="flex min-h-[330px] font-mono text-sm leading-7"><div aria-hidden="true" className="w-11 shrink-0 bg-[#252f44] py-5 text-right text-slate-300">{code.split('\n').map((_, i) => <div className="pr-3" key={i}>{i + 1}</div>)}</div><textarea aria-label="Editor kode Python" spellCheck={false} value={code} onChange={e => { setCode(e.target.value); setPassed(false); }} onKeyDown={e => { if (e.key === 'Tab') { e.preventDefault(); const el = e.currentTarget; const pos = el.selectionStart; setCode(code.slice(0, pos) + '    ' + code.slice(el.selectionEnd)); requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = pos + 4; }); } }} className="min-h-[330px] min-w-0 flex-1 resize-y bg-transparent p-5 text-[#d0dffb] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#83a8ff]" /></div>
          <div className="flex flex-wrap items-center gap-2 border-y border-[#4b5875] bg-[#303c55] p-3"><button disabled={running} className={`${btn} flex items-center gap-2 bg-[#bfed8c] text-[#203019] disabled:bg-slate-300`} onClick={run}><Icon name="play" className="h-4 w-4" />{running ? 'Menjalankan…' : 'Jalankan'}</button><button aria-label="Reset kode" className={btn} onClick={() => { setCode('# Program pertamaku\nprint("Halo, Python!")'); setPassed(false); }}><Icon name="reset" /></button><button className={btn} onClick={() => { setCode(''); setPassed(false); }}>Kosongkan</button><button className={`${btn} ml-auto`} onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setOutput('Clipboard tidak tersedia. Pilih dan salin kode secara manual.'); } }}>{copied ? 'Tersalin!' : 'Salin'}</button></div>
          <div className="p-5"><div className="mb-5 flex items-center justify-between text-sm font-semibold"><span className="flex items-center gap-2"><Icon name="code" />Output console</span><button className="min-h-11 px-2 text-xs text-slate-300" onClick={() => setOutput('')}>Bersihkan</button></div><pre aria-live="polite" className="min-h-28 whitespace-pre-wrap break-words font-mono text-sm leading-6 text-slate-200">{output || '› Jalankan kode untuk melihat hasilnya di sini.'}</pre>{passed && <p className="my-3 text-sm text-[#c4ee8f]">✓ Output sesuai target. Lanjutkan ke evaluasi.</p>}<p role="status" className="border-t border-[#43516b] pt-4 text-xs text-slate-300">{runtime}</p><p className="mt-2 text-xs leading-5 text-slate-300">Pyodide diunduh dari CDN. Kode berjalan dalam Web Worker terpisah; jangan masukkan data rahasia.</p></div>
        </section>
      </div>
    </main>
  </div>;
}
