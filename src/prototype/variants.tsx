// PROTOTYPE：主編輯畫面的三種版面。每個版面自己決定結構，只共用時間軸和工具內容。
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { makeSong, type Demo, type Section } from './data';
import { AddChord, ChordDetail, Entrances, Sing } from './panels';
import { FretTimeline, Icon, KIND_LABEL, usePlaySim, useWide } from './shared';

export interface VProps { demo: Demo; onDemo: (d: Demo) => void }

function useSong(demo: Demo) {
  const sections = useMemo(() => makeSong(demo), [demo]);
  const [activeId, setActiveId] = useState('v1');
  const [selId, setSelId] = useState<string | null>(null);
  useEffect(() => setSelId(null), [demo, activeId]);
  const section = sections.find((s) => s.id === activeId) ?? sections[0]!;
  const selected = section.chords.find((c) => c.id === selId);
  return { sections, section, activeId, setActiveId, selId, setSelId, selected };
}
const bars = (s: Section) => s.chords.reduce((n, c) => n + c.beats, 0) / 4;

function Structure({ sections, activeId, onPick, playingId }: { sections: Section[]; activeId: string; onPick: (id: string) => void; playingId?: string | undefined }) {
  return (
    <div className="pa-struct" role="tablist" aria-label="歌曲段落">
      {sections.map((s) => (
        <button key={s.id} role="tab" aria-selected={s.id === activeId} className={`sec-${s.kind} ${s.id === activeId ? 'is-on' : ''} ${playingId === s.id ? 'is-play' : ''}`} onClick={() => onPick(s.id)}>
          <b>{s.label}{s.linked && <em title={`和${s.linked}連動`}>連動</em>}</b>
          <span>{s.chords.length ? `${bars(s)} 小節 · ${s.chords.slice(0, 4).map((c) => c.name).join(' ')}` : '空的'}</span>
        </button>
      ))}
      <button className="pa-struct-add"><Icon.plus /> 加段落</button>
    </div>
  );
}

function TheoryToggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="pb-seg pb-seg-sm" role="group" aria-label="和弦標記">
      <button className={!on ? 'is-on' : ''} aria-pressed={!on} onClick={() => set(false)}>白話</button>
      <button className={on ? 'is-on' : ''} aria-pressed={on} onClick={() => set(true)}>樂理</button>
    </div>
  );
}

function Transport({ playing, toggle, label, scope, setScope, pos, compact = false }: { playing: boolean; toggle: () => void; label: string; scope: string; setScope: (s: 'section' | 'song') => void; pos?: string; compact?: boolean }) {
  return (
    <div className={`pb-transport ${compact ? 'is-compact' : ''}`} role="group" aria-label="播放">
      <button className="pb-play" onClick={toggle} aria-label={playing ? '停止' : label}>{playing ? <Icon.stop /> : <Icon.play />}<span>{playing ? '停止' : label}</span></button>
      <div className="pb-seg" role="group" aria-label="播放範圍">
        <button className={scope === 'section' ? 'is-on' : ''} onClick={() => setScope('section')}>這段</button>
        <button className={scope === 'song' ? 'is-on' : ''} onClick={() => setScope('song')}>整首</button>
      </div>
      <button className="pb-icon" aria-label="循環" aria-pressed="false"><Icon.loop /></button>
      <button className="pb-icon" aria-label="節拍器" aria-pressed="true" data-on><Icon.metro /></button>
      <label className="pb-bpm"><input defaultValue={90} inputMode="numeric" aria-label="速度" /><span>BPM</span></label>
      {pos && <span className="pb-pos">{pos}</span>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// A　琴房書桌：三欄。左歌單、中間時間軸、右邊固定面板；播放列在底部。
// ─────────────────────────────────────────────────────────────
export function VariantA({ demo, onDemo }: VProps) {
  const s = useSong(demo);
  const [scope, setScope] = useState<'section' | 'song'>('section');
  const [mode, setMode] = useState<'add' | 'sing'>(demo === 'sung' ? 'sing' : 'add');
  useEffect(() => setMode(demo === 'sung' ? 'sing' : 'add'), [demo]);
  const [theory, setTheory] = useState(false);
  const play = usePlaySim(s.sections, s.activeId, scope);
  const wide = useWide('(min-width: 1024px)');
  const panelTitle = s.selected ? `第 ${s.section.chords.indexOf(s.selected) + 1} 個和弦` : mode === 'sing' ? '唱旋律' : '加和弦';
  const playSec = play.pos && s.sections.find((x) => x.id === play.pos!.sectionId);
  const playBar = playSec ? (() => {
    let b = 0;
    for (const c of playSec.chords) { if (c.id === play.pos!.chordId) break; b += c.beats; }
    return Math.floor((b + play.pos!.beat) / 4) + 1;
  })() : 0;
  return (
    <div className="va">
      <aside className="va-songs" aria-label="我的歌">
        <p className="va-brand">指板靈感本</p>
        <button className="pb-btn pp-wide"><Icon.plus /> 新歌</button>
        <ul><li className="is-on"><b>夏天的尾巴</b><span>4 段 · 約 1:20</span></li><li><b>未命名歌曲</b><span>1 段</span></li></ul>
      </aside>
      <div className="va-main">
        <header className="va-head">
          {!wide && <button className="pb-icon" aria-label="我的歌"><Icon.menu /></button>}
          <div className="va-title"><h1>夏天的尾巴</h1><span className="pb-saved">已存在這台裝置</span></div>
          <div className="va-tools">
            <button className="pb-icon" aria-label="復原"><Icon.undo /></button>
            <button className="pb-icon" aria-label="重做" disabled><Icon.redo /></button>
            {wide && <TheoryToggle on={theory} set={setTheory} />}
            <div className="pb-seg pb-seg-sm"><button className="is-on">編曲</button><button>譜</button></div>
          </div>
        </header>
        <div className="va-ws">
          <section className="va-edit">
            <Structure sections={s.sections} activeId={s.activeId} onPick={s.setActiveId} playingId={play.pos?.sectionId} />
            <div className="va-sec">
              <div className="va-sec-head">
                <h2>{s.section.label}</h2>
                <span className="pb-meta">{s.section.chords.length ? `${s.section.chords.length} 個和弦 · ${bars(s.section)} 小節` : '還沒有和弦'}</span>
                <button className="pb-select">彈法：民謠刷法 <Icon.chevron /></button>
                <button className="pb-icon" aria-label="這段的更多操作"><Icon.more /></button>
              </div>
              {demo === 'empty' ? (
                <Entrances onSing={() => setMode('sing')} onPaste={() => setMode('add')} onStart={() => {}} />
              ) : (
                <>
                  <FretTimeline section={s.section} selectedId={s.selId} onSelect={(id) => s.setSelId(s.selId === id ? null : id)} pos={play.pos?.sectionId === s.section.id ? play.pos : null} bars={wide ? 4 : 2} onAdd={() => { s.setSelId(null); setMode('add'); }} />
                  <div className="va-actions"><button className={`pb-btn ${mode === 'sing' && !s.selected ? 'is-active' : ''}`} onClick={() => { s.setSelId(null); setMode('sing'); }}><Icon.mic /> 唱旋律</button></div>
                </>
              )}
            </div>
          </section>
          <aside className="va-panel" aria-label={panelTitle}>
            <div className="va-panel-head">
              {s.selected && <button className="pb-icon" aria-label="回到加和弦" onClick={() => s.setSelId(null)}><Icon.back /></button>}
              <h2>{panelTitle}</h2>
              {(s.selected || mode === 'sing') && <button className="pb-icon" aria-label="關閉" onClick={() => { s.setSelId(null); setMode('add'); }}><Icon.close /></button>}
            </div>
            <div className="va-panel-body">
              {s.selected ? <ChordDetail chord={s.selected} theory={theory} /> : mode === 'sing' ? <Sing sung={demo === 'sung'} onHarmonize={() => onDemo('chords')} /> : <AddChord />}
            </div>
          </aside>
        </div>
      </div>
      <footer className="va-bar">
        <Transport playing={play.playing} toggle={play.toggle} label={scope === 'song' ? '播放整首' : `播放${s.section.label}`} scope={scope} setScope={setScope} pos={playSec ? `${playSec.label} 第 ${playBar}／${bars(playSec)} 小節` : undefined} />
      </footer>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// B　錄音軌：整首歌是一條橫的指板，工具收在底部的抽屜（加和弦／這個和弦／唱旋律）。
// ─────────────────────────────────────────────────────────────
export function VariantB({ demo, onDemo }: VProps) {
  const s = useSong(demo);
  const [scope, setScope] = useState<'section' | 'song'>('song');
  const [tray, setTray] = useState<'add' | 'chord' | 'sing' | null>(demo === 'sung' ? 'sing' : 'add');
  useEffect(() => setTray(demo === 'sung' ? 'sing' : 'add'), [demo]);
  useEffect(() => { if (s.selected) setTray('chord'); }, [s.selected]);
  const play = usePlaySim(s.sections, s.activeId, scope);
  const wide = useWide();
  return (
    <div className="vb">
      <header className="vb-head">
        <button className="pb-icon" aria-label="我的歌"><Icon.menu /></button>
        <h1>夏天的尾巴</h1>
        <span className="pb-saved">已存好</span>
        <span className="vb-spacer" />
        <button className="pb-icon" aria-label="復原"><Icon.undo /></button>
        <button className="pb-icon" aria-label="重做" disabled><Icon.redo /></button>
        <button className="pb-icon" aria-label="更多"><Icon.more /></button>
      </header>
      <div className="vb-song" aria-label="整首歌">
        {s.sections.map((sec) => (
          <section key={sec.id} className={`vb-lane sec-${sec.kind} ${sec.id === s.activeId ? 'is-on' : ''}`} onClick={() => s.setActiveId(sec.id)}>
            <header><b>{sec.label}</b>{sec.linked && <em>和{sec.linked}連動</em>}<span>{sec.chords.length ? `${bars(sec)} 小節` : '空的'}</span></header>
            {sec.chords.length || sec.ghostBars ? (
              <FretTimeline section={sec} selectedId={s.selId} onSelect={(id) => { s.setActiveId(sec.id); s.setSelId(id); }} pos={play.pos?.sectionId === sec.id ? play.pos : null} bars={wide ? 4 : 2} />
            ) : sec.id === s.activeId ? (
              <Entrances layout="row" onSing={() => setTray('sing')} onPaste={() => setTray('add')} onStart={() => {}} />
            ) : <p className="pp-hint">點這段開始寫</p>}
          </section>
        ))}
        <button className="pa-struct-add vb-add-sec"><Icon.plus /> 加段落</button>
      </div>
      <div className={`vb-tray ${tray ? 'is-open' : ''}`}>
        <div className="vb-tray-bar">
          <Transport compact playing={play.playing} toggle={play.toggle} label={scope === 'song' ? '播放整首' : `播放${s.section.label}`} scope={scope} setScope={setScope} />
          <div className="vb-tray-tabs" role="tablist" aria-label="工具">
            <button role="tab" aria-selected={tray === 'add'} onClick={() => { s.setSelId(null); setTray(tray === 'add' ? null : 'add'); }}>加和弦</button>
            <button role="tab" aria-selected={tray === 'chord'} disabled={!s.selected} onClick={() => setTray(tray === 'chord' ? null : 'chord')}>{s.selected ? `和弦 ${s.selected.name}` : '這個和弦'}</button>
            <button role="tab" aria-selected={tray === 'sing'} onClick={() => { s.setSelId(null); setTray(tray === 'sing' ? null : 'sing'); }}><Icon.mic /> 唱旋律</button>
          </div>
        </div>
        {tray && (
          <div className="vb-tray-body">
            {tray === 'chord' && s.selected ? <ChordDetail chord={s.selected} theory={false} /> : tray === 'sing' ? <Sing sung={demo === 'sung'} onHarmonize={() => onDemo('chords')} /> : <AddChord compact />}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// C　一步一步：一欄置中，一次專心一段。工具直接展開在時間軸裡（點哪裡、就在那裡出現），唱旋律是三步驟。
// ─────────────────────────────────────────────────────────────
export function VariantC({ demo, onDemo }: VProps) {
  const s = useSong(demo);
  const [scope, setScope] = useState<'section' | 'song'>('section');
  const [adding, setAdding] = useState(false);
  const [singStep, setSingStep] = useState<0 | 1 | 2 | 3>(demo === 'sung' ? 3 : 0);
  useEffect(() => setSingStep(demo === 'sung' ? 3 : 0), [demo]);
  const play = usePlaySim(s.sections, s.activeId, scope);
  const wide = useWide();
  const idx = s.sections.indexOf(s.section);
  const inline: ReactNode = s.selected ? (
    <div className="vc-inline"><button className="pb-icon vc-x" aria-label="收起" onClick={() => s.setSelId(null)}><Icon.close /></button><ChordDetail chord={s.selected} theory={false} /></div>
  ) : null;
  return (
    <div className="vc">
      <header className="vc-head">
        <button className="pb-icon" aria-label="我的歌"><Icon.menu /></button>
        <h1>夏天的尾巴</h1>
        <button className="pb-icon" aria-label="復原"><Icon.undo /></button>
      </header>
      <nav className="vc-steps" aria-label="段落">
        {s.sections.map((sec, i) => (
          <button key={sec.id} className={`sec-${sec.kind} ${sec.id === s.activeId ? 'is-on' : ''}`} onClick={() => s.setActiveId(sec.id)} aria-current={sec.id === s.activeId}>
            <span className="vc-dot" />{sec.label}{i < s.sections.length - 1 && <span className="vc-line" aria-hidden="true" />}
          </button>
        ))}
        <button className="vc-plus" aria-label="加段落"><Icon.plus /></button>
      </nav>
      <main className="vc-page">
        <div className="vc-title">
          <p className="pb-meta">第 {idx + 1} 段，共 {s.sections.length} 段 · {KIND_LABEL[s.section.kind]}</p>
          <h2>{s.section.label}</h2>
        </div>

        {(demo !== 'chords' || singStep > 0) && (
          <ol className="vc-flow" aria-label="唱旋律、配和弦">
            {['唱旋律', '確認唱到的音', '配上和弦'].map((t, i) => (
              <li key={t} className={singStep > i + 1 || (singStep === 3 && i < 2) ? 'is-done' : singStep === i + 1 || (singStep === 3 && i === 2) ? 'is-now' : ''}>
                <span>{i + 1}</span>{t}
              </li>
            ))}
          </ol>
        )}

        {demo === 'empty' && singStep === 0 ? (
          <Entrances layout="stack" onSing={() => setSingStep(1)} onPaste={() => setAdding(true)} onStart={() => {}} />
        ) : demo === 'empty' && singStep === 1 ? (
          <div className="vc-card"><Sing sung={false} /></div>
        ) : (
          <FretTimeline section={s.section} selectedId={s.selId} onSelect={(id) => { setAdding(false); s.setSelId(s.selId === id ? null : id); }} pos={play.pos?.sectionId === s.section.id ? play.pos : null} bars={wide ? 4 : 2} onAdd={() => { s.setSelId(null); setAdding(!adding); }} insertAfter={s.selId} insertSlot={inline} />
        )}

        {demo === 'sung' && (
          <div className="vc-card vc-next"><Sing sung onHarmonize={() => onDemo('chords')} /></div>
        )}
        {adding && <div className="vc-card"><div className="vc-card-head"><h3>加和弦（加在最後）</h3><button className="pb-icon" aria-label="收起" onClick={() => setAdding(false)}><Icon.close /></button></div><AddChord compact /></div>}
        {demo === 'chords' && !adding && !s.selected && (
          <div className="vc-more"><button className="pb-btn" onClick={() => setSingStep(1)}><Icon.mic /> 唱旋律</button></div>
        )}
        <div className="vc-pager">
          <button className="pb-btn" disabled={idx === 0} onClick={() => s.setActiveId(s.sections[idx - 1]!.id)}>← {s.sections[idx - 1]?.label ?? ''}</button>
          <button className="pb-btn" disabled={idx === s.sections.length - 1} onClick={() => s.setActiveId(s.sections[idx + 1]!.id)}>{s.sections[idx + 1]?.label ?? ''} →</button>
        </div>
      </main>
      <footer className="vc-bar">
        <Transport compact playing={play.playing} toggle={play.toggle} label={`播放${s.section.label}`} scope={scope} setScope={setScope} />
      </footer>
    </div>
  );
}
