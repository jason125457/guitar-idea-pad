// PROTOTYPE：三個版面共用的小零件（指板時間軸、和弦圖、模擬播放、圖示）。
// 版面本身不共用，各版面自己決定怎麼擺。
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Chord, Note, Section } from './data';

// ── 模擬播放：90 BPM，一拍一拍走，沒有聲音 ──
export interface Pos { sectionId: string; chordId: string; beat: number }
export function usePlaySim(sections: Section[], activeId: string, scope: 'section' | 'song') {
  const [pos, setPos] = useState<Pos | null>(null);
  const plan = useRef<{ sectionId: string; chordId: string; beat: number }[]>([]);
  const i = useRef(0);
  useEffect(() => {
    if (!pos) return;
    const t = setInterval(() => {
      i.current += 1;
      const next = plan.current[i.current];
      if (!next) { setPos(null); return; }
      setPos(next);
    }, 60000 / 90);
    return () => clearInterval(t);
  }, [pos === null]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => {
    const list = scope === 'song' ? sections : sections.filter((s) => s.id === activeId);
    plan.current = list.flatMap((s) => s.chords.flatMap((c) => Array.from({ length: c.beats }, (_, b) => ({ sectionId: s.id, chordId: c.id, beat: b }))));
    i.current = 0;
    setPos(plan.current[0] ?? null);
  };
  return { pos, playing: pos !== null, toggle: () => (pos ? setPos(null) : start()) };
}

export function useWide(q = '(min-width: 720px)') {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

// ── 指板時間軸：底是指板、每 4 拍一根黃銅琴格、方塊寬度＝拍數 ──
interface TLProps {
  section: Section;
  selectedId: string | null;
  onSelect: (id: string) => void;
  pos: Pos | null;
  /** 一列幾小節 */
  bars?: number;
  onAdd?: () => void;
  addLabel?: string;
  /** 指定插入點：在這個和弦後面插入一個小卡（C 版用） */
  insertAfter?: string | null;
  insertSlot?: ReactNode;
}
export function FretTimeline({ section, selectedId, onSelect, pos, bars = 4, onAdd, addLabel = '加和弦', insertAfter, insertSlot }: TLProps) {
  const cols = bars * 4;
  const mel = section.melody;
  const lo = mel.length ? Math.min(...mel.map((x) => x.midi)) : 0;
  const hi = mel.length ? Math.max(...mel.map((x) => x.midi)) : 0;
  const span = Math.max(12, hi - lo + 2);
  const base = (lo + hi) / 2 - span / 2;
  const lane = (start: number, len: number) =>
    mel.length > 0 && (
      <span className="pt-mel" aria-hidden="true">
        {mel.filter((x: Note) => x.beat < start + len && x.beat + x.beats > start).map((x) => (
          <span key={x.beat} className="pt-note" style={{ left: `${((Math.max(x.beat, start) - start) / len) * 100}%`, width: `${((Math.min(x.beat + x.beats, start + len) - Math.max(x.beat, start)) / len) * 100}%`, bottom: `calc((100% - 16px) * ${(x.midi - base) / span})` }}>
            {x.name}
          </span>
        ))}
      </span>
    );

  type Item = { kind: 'chord'; c: Chord; start: number } | { kind: 'ghost'; start: number } | { kind: 'add' } | { kind: 'slot' };
  const items: Item[] = [];
  let beat = 0;
  for (const c of section.chords) {
    items.push({ kind: 'chord', c, start: beat });
    beat += c.beats;
    if (insertAfter === c.id && insertSlot) items.push({ kind: 'slot' });
  }
  for (let g = 0; g < section.ghostBars; g++) items.push({ kind: 'ghost', start: beat + g * 4 });
  if (onAdd) items.push({ kind: 'add' });

  // 依拍數換列：一列 cols 拍
  const rows: Item[][] = [[]];
  let used = 0;
  for (const it of items) {
    const w = it.kind === 'chord' ? Math.min(it.c.beats, cols) : it.kind === 'slot' ? cols : 4;
    if (it.kind === 'slot') { rows.push([it], []); used = 0; continue; }
    if (used + w > cols) { rows.push([]); used = 0; }
    rows[rows.length - 1]!.push(it);
    used += w;
  }

  return (
    <div className="pt-board" style={{ ['--bars' as string]: bars }} aria-label="和弦時間軸">
      {rows.filter((r) => r.length).map((row, ri) =>
        row[0]?.kind === 'slot' ? <div key={ri} className="pt-slot">{insertSlot}</div> : (
          <ol key={ri} className="pt-row" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {row.map((it) => {
              if (it.kind === 'chord') {
                const { c, start } = it;
                const playing = pos?.chordId === c.id;
                const sel = selectedId === c.id;
                return (
                  <li key={c.id} className={`pt-chord tag-${c.tag} ${sel ? 'is-sel' : ''} ${playing ? 'is-play' : ''}`} style={{ gridColumn: `span ${Math.min(c.beats, cols)}` }}>
                    <button type="button" onClick={() => onSelect(c.id)} aria-pressed={sel}>
                      {start % 4 === 0 && <span className="pt-barno">{start / 4 + 1}</span>}
                      {lane(start, c.beats)}
                      <span className="pt-name">{c.name}</span>
                      <span className="pt-role">{c.role}</span>
                      {c.clash && <span className="pt-clash">和旋律有摩擦</span>}
                      <span className="pt-beats">
                        {Array.from({ length: c.beats }, (_, b) => <span key={b} className={playing && pos!.beat === b ? 'on' : playing && pos!.beat > b ? 'past' : ''} />)}
                      </span>
                    </button>
                  </li>
                );
              }
              if (it.kind === 'ghost')
                return (
                  <li key={`g${it.start}`} className="pt-chord pt-ghost" style={{ gridColumn: 'span 4' }}>
                    <div>
                      <span className="pt-barno">{it.start / 4 + 1}</span>
                      {lane(it.start, 4)}
                      <span className="pt-ghost-text">還沒配和弦</span>
                    </div>
                  </li>
                );
              return (
                <li key="add" className="pt-chord pt-add" style={{ gridColumn: 'span 4' }}>
                  <button type="button" onClick={onAdd}>＋ {addLabel}</button>
                </li>
              );
            })}
          </ol>
        ),
      )}
    </div>
  );
}

// ── 和弦圖（直式，六弦在左） ──
export function ChordBox({ frets, size = 64 }: { frets: (number | null)[]; size?: number }) {
  const played = frets.filter((f): f is number => f !== null && f > 0);
  const min = played.length ? Math.min(...played) : 1;
  const top = Math.max(...played, 0) <= 4 ? 1 : min;
  const w = size, h = size * 1.15, x0 = 10, y0 = 14, sx = (w - 20) / 5, sy = (h - 22) / 4;
  return (
    <svg className="pt-box" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {top === 1 ? <line x1={x0} x2={x0 + 5 * sx} y1={y0} y2={y0} strokeWidth="3" className="nut" /> : <text x={0} y={y0 + sy * 0.7} className="fretno">{top}</text>}
      {[0, 1, 2, 3, 4].map((r) => <line key={r} x1={x0} x2={x0 + 5 * sx} y1={y0 + r * sy} y2={y0 + r * sy} className="fret" />)}
      {[0, 1, 2, 3, 4, 5].map((s) => <line key={s} x1={x0 + s * sx} x2={x0 + s * sx} y1={y0} y2={y0 + 4 * sy} className="string" />)}
      {frets.map((f, s) =>
        f === null ? <text key={s} x={x0 + s * sx} y={y0 - 4} textAnchor="middle" className="mute">×</text>
        : f === 0 ? <circle key={s} cx={x0 + s * sx} cy={y0 - 6} r="2.6" className="open" />
        : <circle key={s} cx={x0 + s * sx} cy={y0 + (f - top + 0.5) * sy} r={sx * 0.36} className="dot" />,
      )}
    </svg>
  );
}

// ── 圖示（線條 2px） ──
const I = ({ d, children }: { d?: string; children?: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d ? <path d={d} /> : children}</svg>
);
export const Icon = {
  play: () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M7 5v14l12-7z" fill="currentColor" /></svg>,
  stop: () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" /></svg>,
  loop: () => <I d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" />,
  metro: () => <I d="M9 3h6l4 18H5zM12 15l5-9M7 15h10" />,
  undo: () => <I d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3" />,
  redo: () => <I d="M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3" />,
  mic: () => <I><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></I>,
  paste: () => <I><rect x="8" y="3" width="8" height="4" rx="1" /><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" /></I>,
  list: () => <I d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  close: () => <I d="M18 6L6 18M6 6l12 12" />,
  back: () => <I d="M15 18l-6-6 6-6" />,
  menu: () => <I d="M4 6h16M4 12h16M4 18h16" />,
  more: () => <I><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></I>,
  chevron: () => <I d="M6 9l6 6 6-6" />,
  plus: () => <I d="M12 5v14M5 12h14" />,
};

export const KIND_LABEL: Record<Section['kind'], string> = { intro: '前奏', verse: '主歌', chorus: '副歌', bridge: '橋段' };
