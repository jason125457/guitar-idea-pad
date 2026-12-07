import type { ChordRef } from './chord';
import { classifyChord, diatonicChords, romanNumeral, type Mode } from './key';
import { mod12 } from './pitch';
import { quality } from './qualities';

export interface Substitute {
  chord: ChordRef;
  roman: string;
  kind: '同功能代理' | '借用和弦' | '副屬和弦';
  /** 給沒有樂理基礎的人看的一句話 */
  reason: string;
}

const mk = (pc: number, qualityId: string): ChordRef => ({ rootPc: mod12(pc), qualityId, bassPc: mod12(pc) });

/** 整把和弦平移半音數（換調用）。 */
export const shiftChord = (c: ChordRef, d: number): ChordRef => ({ ...c, rootPc: mod12(c.rootPc + d), bassPc: mod12(c.bassPc + d) });

const FUNCTION_TEXT = {
  T: '同樣是「回家」的穩定感，只是色彩不一樣',
  S: '同樣是「離開家、往外走」的位置，只是色彩不一樣',
  D: '同樣是「想回家」的緊張位置，只是色彩不一樣',
} as const;

// 借用：[離主音幾個半音, 三和弦, 七和弦, 說明]
const BORROW: Record<Mode, [number, string, string, string][]> = {
  major: [
    [5, 'min', 'm7', '把四級變成小和弦，一下子帶點惆悵，很多抒情歌的招牌'],
    [8, 'maj', 'maj7', '借自小調，戲劇性的轉折，瞬間打破順階單調'],
    [10, 'maj', '7', '借自小調，英倫搖滾／獨立樂團常用，聽起來開闊'],
    [3, 'maj', 'maj7', '借自小調，帶一點搖滾感'],
  ],
  minor: [[5, 'maj', '7', '小調裡換成大和弦，暗中透出一點光']],
};

/**
 * 這個和弦的位置還可以換成什麼：同功能代理、借用、副屬（接向下一個和弦）。
 * 規則式，沒有排序；呼叫端自己挑。
 */
export function substitutesFor(chord: ChordRef, key: { tonic: number; mode: Mode }, next?: ChordRef): Substitute[] {
  const { tonic, mode } = key;
  const seventh = quality(chord.qualityId).intervals.length >= 4;
  const out: Substitute[] = [];
  const seen = new Set([`${chord.rootPc}:${chord.qualityId}`]);
  const add = (c: ChordRef, kind: Substitute['kind'], reason: string) => {
    const id = `${c.rootPc}:${c.qualityId}`;
    if (seen.has(id)) return;
    seen.add(id);
    out.push({ chord: c, roman: romanNumeral(c, tonic, mode), kind, reason });
  };

  const fn = classifyChord(chord, tonic, mode).function;
  if (fn !== 'other') {
    for (const d of diatonicChords(key, seventh)) {
      if (classifyChord(d, tonic, mode).function === fn) add(d, '同功能代理', FUNCTION_TEXT[fn]);
    }
  }
  for (const [rel, tri, sev, reason] of BORROW[mode]) add(mk(tonic + rel, seventh ? sev : tri), '借用和弦', reason);
  if (next && mod12(next.rootPc + 7) !== chord.rootPc) {
    add(mk(next.rootPc + 7, '7'), '副屬和弦', `把下一個和弦（${romanNumeral(next, tonic, mode)}）推出來，推進感強，像在敲門`);
  }
  return out;
}
