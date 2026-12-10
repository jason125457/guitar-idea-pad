// PROTOTYPE：工具內容（加和弦、這個和弦、唱旋律、空白段落入口）。
// 只是內容；放在哪裡、怎麼開關由各版面決定。
import { useState } from 'react';
import { PALETTE, SHAPES, STARTERS, type Chord } from './data';
import { ChordBox, Icon } from './shared';

export function AddChord({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<'common' | 'next' | 'paste' | 'board'>('common');
  const tabs = [['common', '常用'], ['next', '接下來'], ['paste', '貼上'], ['board', '在指板上按']] as const;
  return (
    <div className="pp-add">
      <div className="pp-tabs" role="tablist">
        {tabs.map(([id, l]) => (
          <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'is-on' : ''} onClick={() => setTab(id)}>{l}</button>
        ))}
      </div>
      {tab === 'common' && (
        <>
          <p className="pp-hint">C 大調裡最常用的和弦。點一下就加在選中的後面。</p>
          <ul className={`pp-pal ${compact ? 'is-compact' : ''}`}>
            {PALETTE.map((p) => (
              <li key={p.name}><button><span className="pp-pal-name">{p.name}</span><span className="pp-pal-role">{p.role}</span></button></li>
            ))}
          </ul>
        </>
      )}
      {tab === 'next' && (
        <ul className="pp-next">
          {[['Am', '溫暖收尾', '回到家旁邊，安全'], ['Fm', '苦甜', '借平行小調的和弦，帶點惆悵'], ['E7', '轉折', '把耳朵帶去 Am']].map(([n, mood, why]) => (
            <li key={n}><div><b className="pp-big">{n}</b> <span className="pp-mood">{mood}</span><p>{why}</p></div><button className="pb-btn">試聽</button><button className="pb-btn">加入</button></li>
          ))}
        </ul>
      )}
      {tab === 'paste' && (
        <div className="pp-paste">
          <label htmlFor="pp-paste">把網路上或 AI 給的和弦貼在這裡</label>
          <textarea id="pp-paste" rows={4} defaultValue={'主歌：F G Em Am Dm G C\n副歌：F G Em Am F G C'} />
          <button className="pb-btn is-primary">整理成段落</button>
        </div>
      )}
      {tab === 'board' && (
        <div className="pp-boardtab">
          <ChordBox frets={[null, 3, 2, 0, 1, 0]} size={120} />
          <p className="pp-hint">在指板上點出你的指型，會告訴你這是什麼和弦。</p>
          <p><b className="pp-big">C</b> 家</p>
        </div>
      )}
    </div>
  );
}

export function ChordDetail({ chord, theory }: { chord: Chord; theory: boolean }) {
  return (
    <div className="pp-chord">
      <div className="pp-chord-head">
        <b className="pp-huge">{chord.name}</b>
        <span className="pp-role">{theory ? chord.roman : chord.role}</span>
        <button className="pb-btn">試聽</button>
      </div>
      {chord.clash && <p className="pp-note is-danger">旋律的 B4 和這個和弦有半音摩擦。換成 <b>Dm7</b> 或 <b>G</b> 會比較順。</p>}
      <div className="pp-row"><span>拍數</span><div className="pb-seg">{[2, 4, 8].map((b) => <button key={b} className={b === chord.beats ? 'is-on' : ''}>{b} 拍</button>)}</div></div>
      <h3 className="pp-sub">換個按法</h3>
      <ul className="pp-shapes">
        {SHAPES.map((s) => (
          <li key={s.label}><button className={s.badge === '目前' ? 'is-on' : ''}><ChordBox frets={s.frets} size={56} /><span>{s.label}</span>{s.badge && <em>{s.badge}</em>}</button></li>
        ))}
      </ul>
      <div className="pp-row pp-danger-row"><button className="pb-btn">← 往前</button><button className="pb-btn">往後 →</button><button className="pb-btn is-danger-text">刪除</button></div>
    </div>
  );
}

/** 唱旋律：idle → 唱完（sung）會直接接「下一步：配和弦」 */
export function Sing({ sung, onHarmonize }: { sung: boolean; onHarmonize?: () => void }) {
  const [tweak, setTweak] = useState(false);
  if (!sung)
    return (
      <div className="pp-sing">
        <p>先數四拍，再跟著這段的和弦唱。用「啦」也可以。</p>
        <div className="pp-row"><span>伴奏</span><div className="pb-seg"><button className="is-on">和弦</button><button>只有節拍器</button></div></div>
        <button className="pb-btn is-primary pp-wide"><Icon.mic /> 開始唱</button>
        <p className="pp-hint">戴耳機效果最好，麥克風才不會收到吉他聲。</p>
      </div>
    );
  return (
    <div className="pp-sing">
      <p className="pp-done">錄好了：16 個音、4 小節。</p>
      <div className="pp-nextstep">
        <h3>下一步：幫這段旋律配和弦</h3>
        <p>會用 <b>C 大調</b>、簡單的三和弦，每小節配一個。配完每個都可以再換。</p>
        <button className="pb-btn is-primary pp-wide" onClick={onHarmonize}>配上和弦</button>
        <button className="pp-link" aria-expanded={tweak} onClick={() => setTweak(!tweak)}>調整：換調、多點色彩 <Icon.chevron /></button>
        {tweak && (
          <div className="pp-tweak">
            <div className="pp-row"><span>調</span><div className="pb-seg"><button className="is-on">C 大調</button><button>A 小調</button><button>其他…</button></div></div>
            <div className="pp-row"><span>和弦</span><div className="pb-seg"><button className="is-on">簡單</button><button>多點色彩</button></div></div>
          </div>
        )}
      </div>
      <details className="pp-takes"><summary>唱過 2 次，現在用最新的一次</summary><ul><li>第 2 次 · 21:54 <b>使用中</b></li><li>第 1 次 · 21:50</li></ul></details>
      <button className="pb-btn pp-wide">再唱一次</button>
    </div>
  );
}

/** 空白段落：三個同等的大入口 */
export function Entrances({ onSing, onPaste, onStart, layout = 'row' }: { onSing: () => void; onPaste: () => void; onStart: () => void; layout?: 'row' | 'stack' }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`pp-entr is-${layout}`}>
      <p className="pp-entr-q">這段要怎麼開始？</p>
      <div className="pp-entr-list">
        <button onClick={onSing}><Icon.mic /><b>唱一段旋律</b><span>先哼出來，再幫你配和弦</span></button>
        <button onClick={onPaste}><Icon.paste /><b>貼上和弦進行</b><span>網路上或 AI 給的和弦都可以</span></button>
        <button onClick={() => { setOpen(!open); onStart(); }} aria-expanded={open}><Icon.list /><b>從常見進行開始</b><span>先套一組，再慢慢改</span></button>
      </div>
      {open && (
        <ul className="pp-starters">
          {STARTERS.map((s) => <li key={s.name}><div><b>{s.name}</b><span className="pp-st-ch">{s.chords}</span><span className="pp-hint">{s.feel}</span></div><button className="pb-btn">試聽</button><button className="pb-btn">用這組</button></li>)}
        </ul>
      )}
    </div>
  );
}
