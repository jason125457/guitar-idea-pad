import { useEffect, useRef, useState } from 'react';
import { BPM_RANGE } from '../core';

export type PlayScope = 'section' | 'from' | 'song';

type Props = {
  playing: boolean;
  canPlay: boolean;
  onPlay: () => void;
  onStop: () => void;
  /** 播放鍵上的完整說明，例如「播放主歌」「從主歌播到結尾」 */
  playLabel: string;
  scope: PlayScope;
  /** 在結構條上選了範圍時，三個範圍鈕都不亮 */
  rangeActive: boolean;
  onScope: (s: PlayScope) => void;
  loop: boolean;
  onLoop: () => void;
  metro: boolean;
  onMetro: () => void;
  bpmText: string;
  onBpmText: (t: string) => void;
  onBpmCommit: () => void;
  sectionName: string;
};

const SCOPES: { id: PlayScope; label: string }[] = [
  { id: 'section', label: '這段' },
  { id: 'from', label: '接著播' },
  { id: 'song', label: '整首' },
];

/**
 * 底部固定的播放列：播放、範圍、循環、節拍器、速度。
 * 手機上寬度不夠，循環／節拍器／速度收進右邊的「速度」按鈕，點開往上展開。
 */
export function TransportBar(p: Props) {
  const [moreOpen, setMoreOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!moreOpen) return;
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !barRef.current?.contains(e.target as Node)) setMoreOpen(false);
    };
    window.addEventListener('pointerdown', close);
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('pointerdown', close);
      window.removeEventListener('keydown', close);
    };
  }, [moreOpen]);

  return (
    <div className="tbar no-print" ref={barRef} role="group" aria-label="播放">
      <div className="tbar-in">
        {p.playing ? (
          <button type="button" className="btn btn-primary tp-play" onClick={p.onStop}>
            <span aria-hidden="true">■</span> 停止
          </button>
        ) : (
          <button type="button" className="btn btn-primary tp-play" disabled={!p.canPlay} onClick={p.onPlay} title={p.playLabel}>
            <span aria-hidden="true">▶</span> <span className="tp-label">{p.playLabel}</span>
          </button>
        )}
        <div className="seg seg-sm tp-scope" role="group" aria-label="播放範圍">
          {SCOPES.map((s) => {
            const on = p.scope === s.id && !p.rangeActive;
            return (
              <button key={s.id} type="button" className={`seg-btn ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => p.onScope(s.id)}>
                {s.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`btn btn-sm tp-more ${moreOpen ? 'is-active' : ''}`}
          aria-expanded={moreOpen}
          aria-controls="tp-extra"
          onClick={() => setMoreOpen((o) => !o)}
        >
          <span className="mono">{p.bpmText || '—'}</span>
          <span className="tp-more-unit">BPM</span>
        </button>

        <div id="tp-extra" className={`tp-extra ${moreOpen ? 'is-open' : ''}`}>
          <button
            type="button"
            className={`btn btn-sm tp-toggle ${p.loop ? 'is-active' : ''}`}
            aria-pressed={p.loop}
            onClick={p.onLoop}
            title="循環播放（這段、接著播、整首、選的範圍都適用）"
          >
            <span aria-hidden="true">⟳</span> 循環
          </button>
          <button
            type="button"
            className={`btn btn-sm tp-toggle ${p.metro ? 'is-active' : ''}`}
            aria-pressed={p.metro}
            onClick={p.onMetro}
            title="播放時一起打節拍器（下一次按播放生效）"
          >
            <span aria-hidden="true">♪</span> 節拍器
          </button>
          <label className="bpm">
            <input
              type="number"
              inputMode="numeric"
              className="input input-sm mono"
              min={BPM_RANGE[0]}
              max={BPM_RANGE[1]}
              value={p.bpmText}
              onChange={(e) => p.onBpmText(e.target.value)}
              onBlur={p.onBpmCommit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') p.onBpmCommit();
              }}
              aria-label={`${p.sectionName}的速度（BPM）`}
            />
            <span aria-hidden="true">BPM</span>
          </label>
        </div>
      </div>
    </div>
  );
}
