import { useSyncExternalStore } from 'react';
import { curriculum } from './components';

export type Role = 'super' | 'teacher' | 'student';
export type Status = 'aktif' | 'nonaktif' | 'menunggu' | 'ditolak';
export interface User { username: string; name: string; password: string; role: Role; status: Status; level: number; xp: number; completed: number[]; answeredOk: number[]; scores: { room: string; score: number; at: number }[]; bio: string; avatar: string; border: string; created: number; lastActive: number }
export interface Material { id: number; title: string; level: number; desc: string; content: string; order: number; status: 'draft' | 'publish'; open: boolean }
export interface Question { id: number; text: string; type: 'pilihan' | 'coding'; options: string[]; answer: string; explanation: string; xp: number; level: number; materialId?: number }
export interface Room { id: number; name: string; materialIds: number[]; extraIds: number[] }
export interface Announcement { id: number; title: string; body: string; target: 'all' | number; at: number }
export interface Submission { id: number; username: string; materialId: number; code: string; at: number; status: 'menunggu' | 'dinilai' | 'revisi'; score?: number; feedback?: string }
export interface Project { id: number; username: string; title: string; desc: string; code: string; published: boolean; at: number }
export interface Notice { id: number; text: string; at: number; username: string }
export interface Mission { id: number; name: string; xp: number }
export interface Badge { id: number; name: string; desc: string; minXp: number }
export interface DB { users: User[]; materials: Material[]; questions: Question[]; rooms: Room[]; announcements: Announcement[]; submissions: Submission[]; projects: Project[]; notices: Notice[]; modulesOpen: string[]; missions: Mission[]; badges: Badge[]; log: { u: string; at: number; materialId: number }[] }

const KEY = 'ins-db-v1';
export const uid = () => Date.now() * 1000 + Math.floor(Math.random() * 1000);
export const newUser = (p: Partial<User> & { username: string; name: string; password: string }): User => ({ role: 'student', status: 'aktif', level: 1, xp: 0, completed: [], answeredOk: [], scores: [], bio: '', avatar: '', border: '#5685f6', created: Date.now(), lastActive: 0, ...p });

function seed(): DB {
  const materials: Material[] = [];
  curriculum.forEach((c, l) => c.chapters.forEach((title, i) => materials.push({ id: l * 12 + i, title, level: l + 1, desc: '', content: '', order: i + 1, status: 'publish', open: l * 12 + i === 0 })));
  return {
    users: [newUser({ username: 'inS', name: 'Admin inS', password: 'coding', role: 'super', bio: 'Super Admin inS Python Academy' })],
    materials,
    questions: [
      { id: 1, text: 'Apa fungsi tanda kutip di dalam print("Hello")?', type: 'pilihan', options: ['Menandai string (teks)', 'Mengulang instruksi', 'Membuat komentar', 'Menghapus variabel'], answer: '0', explanation: 'Tanda kutip membatasi string, yaitu teks yang akan ditampilkan.', xp: 25, level: 1, materialId: 0 },
      { id: 2, text: 'Tulis program yang menampilkan tepat: Halo', type: 'coding', options: [], answer: 'Halo', explanation: 'Gunakan print("Halo").', xp: 50, level: 1, materialId: 0 },
    ],
    rooms: [{ id: 1, name: 'Kuis Bab 1: Introduction to Programming', materialIds: [0], extraIds: [] }],
    announcements: [], submissions: [], projects: [], notices: [], modulesOpen: ['0-0'],
    missions: [{ id: 1, name: 'Selesaikan pelajaran', xp: 100 }, { id: 2, name: 'Jawab soal kuis', xp: 25 }, { id: 3, name: 'Publikasikan project di HUB', xp: 75 }],
    badges: [{ id: 1, name: 'First Code', desc: 'Kumpulkan 100 XP', minXp: 100 }, { id: 2, name: 'Explorer', desc: 'Kumpulkan 300 XP', minXp: 300 }, { id: 3, name: 'Builder', desc: 'Kumpulkan 600 XP', minXp: 600 }, { id: 4, name: 'Pythonista', desc: 'Kumpulkan 1000 XP', minXp: 1000 }],
    log: [],
  };
}
function load(): DB {
  try { const raw = localStorage.getItem(KEY); if (raw) return { ...seed(), ...JSON.parse(raw) }; } catch { /* data rusak: mulai dari seed */ }
  return seed();
}
let db = load();
const subs = new Set<() => void>();
const emit = () => subs.forEach(s => s());
window.addEventListener('storage', e => { if (e.key === KEY) { db = load(); emit(); } });
export function update(fn: (d: DB) => void) {
  const next = structuredClone(db); fn(next); db = next;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* penyimpanan penuh */ }
  emit();
}
export function useDB(): DB { return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb); }, () => db); }
export const roomQuestions = (d: DB, r: Room) => d.questions.filter(q => (q.materialId !== undefined && r.materialIds.includes(q.materialId)) || r.extraIds.includes(q.id));
export function gradeSubmission(id: number, score: number, feedback: string) {
  update(d => {
    const s = d.submissions.find(x => x.id === id); if (!s) return;
    s.score = score; s.feedback = feedback;
    if (score >= 60) {
      s.status = 'dinilai';
      const u = d.users.find(x => x.username === s.username);
      if (u && !u.completed.includes(s.materialId)) { u.completed.push(s.materialId); u.xp += d.missions[0]?.xp ?? 100; d.log.push({ u: u.username, at: Date.now(), materialId: s.materialId }); }
    } else s.status = 'revisi';
  });
}
