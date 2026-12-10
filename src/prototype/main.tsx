// PROTOTYPE：「主編輯畫面（指板＋和弦盤＋時間軸）該長什麼樣？」
// 三種版面 A／B／C，用 ?variant= 切換，?demo= 切換資料狀態，?theme= 強制深淺色。
// 拋棄式：選定後只把結論搬進正式 code，這個資料夾不進 main。
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/atkinson-hyperlegible-next/400.css';
import '@fontsource/atkinson-hyperlegible-next/500.css';
import '@fontsource/atkinson-hyperlegible-next/700.css';
import './tokens.css';
import './proto.css';
import { DEMOS, type Demo } from './data';
import { VariantA, VariantB, VariantC } from './variants';

const VARIANTS = [
  { key: 'A', name: '琴房書桌（三欄＋右側面板）', C: VariantA },
  { key: 'B', name: '錄音軌（整首一條＋底部抽屜）', C: VariantB },
  { key: 'C', name: '一步一步（單欄＋就地展開）', C: VariantC },
] as const;

function param(k: string, d: string) {
  return new URLSearchParams(location.search).get(k) ?? d;
}
function setParam(k: string, v: string) {
  const u = new URL(location.href);
  u.searchParams.set(k, v);
  history.replaceState(null, '', u);
}

function Proto() {
  const [v, setV] = useState(param('variant', 'A'));
  const [demo, setDemo] = useState<Demo>(param('demo', 'chords') as Demo);
  const [theme, setTheme] = useState(param('theme', 'auto'));
  const idx = Math.max(0, VARIANTS.findIndex((x) => x.key === v));
  const cur = VARIANTS[idx]!;
  const go = (d: number) => {
    const next = VARIANTS[(idx + d + VARIANTS.length) % VARIANTS.length]!.key;
    setV(next);
    setParam('variant', next);
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });
  useEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);
  document.documentElement.dataset.palette = param('palette', 'neutral');
  return (
    <>
      <cur.C key={`${cur.key}-${demo}`} demo={demo} onDemo={(d) => { setDemo(d); setParam('demo', d); }} />
      <div className="proto-switch" role="toolbar" aria-label="原型切換（不是設計的一部分）">
        <button onClick={() => go(-1)} aria-label="上一個版面">◀</button>
        <span>{cur.key}　{cur.name}</span>
        <button onClick={() => go(1)} aria-label="下一個版面">▶</button>
        <select value={demo} onChange={(e) => { setDemo(e.target.value as Demo); setParam('demo', e.target.value); }} aria-label="資料狀態">
          {DEMOS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
        </select>
        <select value={theme} onChange={(e) => { setTheme(e.target.value); setParam('theme', e.target.value); }} aria-label="深淺色">
          <option value="auto">跟系統</option><option value="dark">深色</option><option value="light">淺色</option>
        </select>
      </div>
    </>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><Proto /></StrictMode>);
