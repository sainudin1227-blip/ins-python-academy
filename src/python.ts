let worker: Worker | null = null;
/** Menjalankan Python asli (Pyodide) di Web Worker. Hanya satu eksekusi dalam satu waktu. */
export function runPython(code: string, ms = 60000): Promise<{ output: string; error?: string }> {
  return new Promise(resolve => {
    if (!worker) worker = new Worker(new URL('./python.worker.js', import.meta.url));
    const w = worker;
    const stop = (msg: string) => { w.terminate(); if (worker === w) worker = null; resolve({ output: '', error: msg }); };
    const t = setTimeout(() => stop('Waktu habis (60 detik). Runtime dihentikan.'), ms);
    w.onmessage = e => { clearTimeout(t); resolve(e.data.error ? { output: '', error: e.data.error } : { output: e.data.output }); };
    w.onerror = () => { clearTimeout(t); stop('Gagal memuat Python. Periksa koneksi internet dan coba lagi.'); };
    w.postMessage(code);
  });
}
