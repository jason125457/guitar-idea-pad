// PROTOTYPE：假資料，全部在記憶體裡，不讀寫 IndexedDB。

export type Tag = 'diatonic' | 'borrowed' | 'secondary' | 'chromatic';
export interface Chord { id: string; name: string; role: string; roman: string; beats: number; tag: Tag; clash?: boolean; frets: (number | null)[] }
export interface Note { beat: number; beats: number; name: string; midi: number }
export interface Section { id: string; label: string; kind: 'intro' | 'verse' | 'chorus' | 'bridge'; chords: Chord[]; melody: Note[]; ghostBars: number; linked?: string }

let n = 0;
const c = (name: string, role: string, roman: string, frets: (number | null)[], beats = 4, tag: Tag = 'diatonic', clash = false): Chord => ({ id: `c${n++}`, name, role, roman, beats, tag, frets, clash });

const F = [1, 3, 3, 2, 1, 1], G = [3, 2, 0, 0, 0, 3], Em = [0, 2, 2, 0, 0, 0], Am = [null, 0, 2, 2, 1, 0], Dm = [null, null, 0, 2, 3, 1], C = [null, 3, 2, 0, 1, 0], E7 = [0, 2, 0, 1, 0, 0], Fm = [1, 3, 3, 1, 1, 1];

const mel = (pairs: [string, number][], start = 0): Note[] => {
  let b = start;
  return pairs.map(([name, beats]) => {
    const pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[name[0] as 'C'] ?? 0;
    const note = { beat: b, beats, name, midi: 12 * (Number(name.slice(-1)) + 1) + pc };
    b += beats;
    return note;
  });
};

const verseMelody = mel([
  ['E4', 1], ['G4', 1], ['A4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['E4', 1],
  ['D4', 1], ['E4', 1], ['G4', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['C4', 1],
]);

export function makeSong(state: Demo): Section[] {
  n = 0;
  const verse: Section = {
    id: 'v1', label: '主歌', kind: 'verse', ghostBars: 0,
    melody: state === 'empty' ? [] : verseMelody,
    chords: state === 'empty' ? [] : state === 'sung' ? [] : [
      c('F', '展開', 'IV', F, 4, 'diatonic', true), c('G', '想回家', 'V', G), c('Em', '穩', 'iii', Em), c('Am', '穩', 'vi', Am),
      c('Dm', '展開', 'ii', Dm), c('G', '想回家', 'V', G, 2), c('E7', '想回 Am', 'V/vi', E7, 2, 'secondary'), c('C', '家', 'I', C, 4), c('C', '家', 'I', C, 4),
    ],
  };
  if (state === 'sung') verse.ghostBars = 4;
  return [
    { id: 'i', label: '前奏', kind: 'intro', melody: [], ghostBars: 0, chords: state === 'empty' ? [] : [c('C', '家', 'I', C), c('G', '想回家', 'V', G), c('Am', '穩', 'vi', Am), c('F', '展開', 'IV', F)] },
    verse,
    { id: 'ch', label: '副歌', kind: 'chorus', melody: [], ghostBars: 0, chords: state === 'empty' ? [] : [c('F', '展開', 'IV', F), c('G', '想回家', 'V', G), c('Em', '穩', 'iii', Em), c('Am', '穩', 'vi', Am), c('Fm', '借來的憂鬱', 'iv', Fm, 4, 'borrowed'), c('G', '想回家', 'V', G), c('C', '家', 'I', C, 8)] },
    { id: 'v2', label: '主歌 2', kind: 'verse', linked: '主歌', melody: [], ghostBars: 0, chords: state === 'empty' ? [] : [c('F', '展開', 'IV', F), c('G', '想回家', 'V', G), c('Em', '穩', 'iii', Em), c('Am', '穩', 'vi', Am)] },
  ];
}

export type Demo = 'empty' | 'chords' | 'sung';
export const DEMOS: { id: Demo; label: string }[] = [
  { id: 'empty', label: '空白段落' },
  { id: 'chords', label: '已有和弦＋旋律' },
  { id: 'sung', label: '剛唱完、還沒配和弦' },
];

export const PALETTE = [
  { name: 'C', role: '家' }, { name: 'Dm', role: '展開' }, { name: 'Em', role: '穩' },
  { name: 'F', role: '展開' }, { name: 'G', role: '想回家' }, { name: 'Am', role: '穩' },
];

export const SHAPES: { label: string; frets: (number | null)[]; badge?: string }[] = [
  { label: '第 1 把 · 大封閉', frets: [1, 3, 3, 2, 1, 1], badge: '目前' },
  { label: '第 1 把 · 小封閉', frets: [null, null, 3, 2, 1, 1], badge: '最好接' },
  { label: '第 5 把 · 4 條弦', frets: [null, 8, 10, 10, 10, 8] },
  { label: '第 8 把 · 封閉', frets: [8, 10, 10, 9, 8, 8] },
];

export const STARTERS = [
  { name: '流行萬用', chords: 'C – G – Am – F', feel: '明亮、好唱' },
  { name: '抒情', chords: 'Am – F – C – G', feel: '從小和弦開始，帶點感傷' },
  { name: '華語抒情', chords: 'F – G – Em – Am – Dm – G – C', feel: '最常聽到的副歌走法' },
];
