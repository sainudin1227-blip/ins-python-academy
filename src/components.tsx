export type IconName = 'home' | 'book' | 'grid' | 'award' | 'chat' | 'settings' | 'moon' | 'diamond' | 'globe' | 'info' | 'bell' | 'chevron' | 'play' | 'right' | 'left' | 'code' | 'chart' | 'lock' | 'check' | 'briefcase' | 'menu' | 'eye' | 'copy' | 'reset' | 'users' | 'plus' | 'trash' | 'edit' | 'search' | 'logout' | 'megaphone' | 'trophy' | 'star' | 'key' | 'upload' | 'x';
const paths: Record<IconName, string> = {
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
  plus: 'M12 5v14 M5 12h14', trash: 'M3 6h18 M8 6V3h8v3 M6 6l1 15h10l1-15 M10 11v6 M14 11v6',
  edit: 'M4 20h4L19 9l-4-4L4 16Z M13 7l4 4', search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z M21 21l-5-5',
  logout: 'M9 21H4V3h5 M16 17l5-5-5-5 M21 12H9', megaphone: 'M3 11v3l14 6V5L3 11Z M7 14l1 6h3l-1-5',
  trophy: 'M7 4h10v6a5 5 0 0 1-10 0Z M7 6H3v2a4 4 0 0 0 4 4 M17 6h4v2a4 4 0 0 1-4 4 M12 15v4 M8 21h8',
  star: 'm12 3 2.8 6 6.2.7-4.6 4.3 1.3 6.3L12 17l-5.7 3.3 1.3-6.3L3 9.7 9.2 9Z',
  key: 'M15 7a4 4 0 1 1-3 6.6L4 21v-3h3v-3h3l1.4-1.4A4 4 0 0 1 15 7Z', upload: 'M12 16V4 M7 9l5-5 5 5 M4 20h16', x: 'M6 6l12 12 M18 6 6 18',
  home: 'm3 10 9-7 9 7v10H3Z M9 20v-7h6v7', book: 'M12 5C8 3 5 3 2 4v15c4-1 6-1 10 1 4-2 6-2 10-1V4c-3-1-6-1-10 1Zm0 0v15',
  grid: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z', award: 'M8 14 6 22l6-3 6 3-2-8 M18 8a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
  chat: 'M21 11a9 8 0 0 1-9 8H8l-5 3 1-7a8 8 0 0 1-1-4 9 8 0 0 1 18 0Z M7 10h10 M7 14h6',
  settings: 'm9 3-1 3-3 1-2 4 2 3v4l4 3 3-1 3 1 4-3v-4l2-3-2-4-3-1-1-3Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  moon: 'M20 15A9 9 0 0 1 9 4 9 9 0 1 0 20 15Z', diamond: 'm3 8 4-5h10l4 5-9 13Zm0 0h18 M7 3l5 18 5-18',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18 M12 3c-5 5-5 13 0 18 5-5 5-13 0-18Z',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M12 11v6 M12 7h.01', bell: 'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4Zm5 3h4',
  chevron: 'm6 9 6 6 6-6', play: 'm8 4 12 8-12 8Z', right: 'm9 5 7 7-7 7', left: 'm15 5-7 7 7 7',
  code: 'm8 5-6 7 6 7 M16 5l6 7-6 7 M14 3l-4 18', chart: 'M4 3v18h17 M8 16v-4 M13 16V7 M18 16v-7',
  lock: 'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v3', check: 'm5 12 4 4L19 6',
  briefcase: 'M3 7h18v14H3z M8 7V3h8v4 M3 12c6 3 12 3 18 0 M12 11v5', menu: 'M3 5h18 M3 12h18 M3 19h18',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  copy: 'M8 8h13v13H8z M16 8V3H3v13h5', reset: 'M3 4v6h6 M3 10a9 9 0 1 1 1 8',
};
export function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" className={`${className} shrink-0`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
export function PythonArt() {
  return <svg viewBox="0 0 350 300" role="img" aria-label="Ilustrasi Python: dua blok kode biru dan kuning dengan orbit" className="h-full w-full">
    <defs><linearGradient id="blue" x2="1" y2="1"><stop stopColor="#88b4ff" /><stop offset="1" stopColor="#4b83df" /></linearGradient><linearGradient id="yellow" x2="1" y2="1"><stop stopColor="#ffeaa2" /><stop offset="1" stopColor="#efbb53" /></linearGradient></defs>
    <ellipse cx="177" cy="158" rx="140" ry="63" transform="rotate(-25 177 158)" fill="none" stroke="#92a8de" strokeDasharray="5 8" />
    <ellipse cx="179" cy="255" rx="85" ry="14" fill="#253a70" />
    <g transform="rotate(-10 175 150)"><path d="M111 136V85q0-21 25-23h61q26 0 26 25v43q0 19-21 19h-53v16h-41q-28 0-28-29v-15q0-25 26-25h57" fill="#274a84" transform="translate(0 10)" /><path d="M111 136V85q0-21 25-23h61q26 0 26 25v43q0 19-21 19h-53v16h-41q-28 0-28-29v-15q0-25 26-25h57" fill="url(#blue)" /><circle cx="140" cy="83" r="6" fill="#e8f4ff" /><path d="M224 151v51q0 21-25 23h-61q-26 0-26-25v-34q0-19 21-19h53v-16h41q28 0 28 29v6q0 25-26 25h-57" fill="#bc8e36" transform="translate(0 9)" /><path d="M224 151v51q0 21-25 23h-61q-26 0-26-25v-34q0-19 21-19h53v-16h41q28 0 28 29v6q0 25-26 25h-57" fill="url(#yellow)" /><circle cx="196" cy="204" r="6" fill="#5c4a33" /></g>
    <g fill="#d3def7" fontFamily="monospace" fontSize="23"><text x="32" y="92" transform="rotate(-15 32 92)">{'{ }'}</text><text x="272" y="207" transform="rotate(12 272 207)">{'</>'}</text></g>
    <path d="m278 61 3 8 9 3-9 3-3 8-3-8-9-3 9-3Z" fill="#ef8fc7" /><circle cx="64" cy="211" r="5" fill="#c3ea95" /><circle cx="268" cy="114" r="4" fill="#a8bfff" />
  </svg>;
}
export const curriculum = [
  { name: 'Python Foundation', chapters: ['Introduction to Programming', 'Basic Syntax', 'Variables and Constants', 'Data Types', 'Operators', 'Input and Output', 'String Manipulation', 'Conditional Statements', 'Loops', 'Collections Introduction', 'Functions Introduction', 'Basic Error Handling'] },
  { name: 'Python Intermediate', chapters: ['Advanced Functions', 'Advanced Data Structures', 'Modules and Packages', 'File Handling', 'Exception Handling', 'Object-Oriented Programming', 'Advanced String and Data Processing', 'Iterators and Generators', 'Decorators and Context Managers', 'Virtual Environments and Dependencies', 'Testing and Debugging', 'Database Fundamentals'] },
  { name: 'Python Advanced', chapters: ['Advanced OOP', 'Advanced Python Internals', 'Functional Programming', 'Concurrency and Parallelism', 'Networking', 'Web Development', 'API Development', 'Data Science Fundamentals', 'Advanced Database', 'Security Fundamentals', 'Performance Optimization', 'Software Architecture'] },
  { name: 'Professional Python Developer', chapters: ['Professional Development Workflow', 'Professional Python Standards', 'Advanced Testing', 'Production Backend Engineering', 'DevOps and Deployment', 'Advanced Security', 'Professional Database Engineering', 'AI and Machine Learning', 'Advanced Software Engineering', 'Professional Project Management', 'Portfolio and Career Preparation', 'Final Capstone Project'] },
];
