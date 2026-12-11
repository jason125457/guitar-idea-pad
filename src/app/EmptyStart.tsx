import { useState, type ReactNode } from 'react';

type Props = {
  sectionName: string;
  onSing: () => void;
  onPaste: () => void;
  /** 常見進行清單（StarterList）：按了第三個入口才展開 */
  starters: ReactNode;
  onExample: () => void;
};

const I = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

/**
 * 空白段落：三個大入口，對應三種開始的方式。
 * 不懂樂理也能挑：有旋律就唱、有現成和弦就貼、什麼都沒有就套一組常見的。
 */
export function EmptyStart({ sectionName, onSing, onPaste, starters, onExample }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="empty entr">
      <p className="entr-q">{sectionName}要從哪裡開始？</p>
      <div className="entr-list">
        <button type="button" className="entr-btn" onClick={onSing}>
          <I>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </I>
          <b>唱一段旋律</b>
          <span>先哼出來，再幫你配和弦</span>
        </button>
        <button type="button" className="entr-btn" onClick={onPaste}>
          <I>
            <rect x="8" y="3" width="8" height="4" rx="1" />
            <path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" />
          </I>
          <b>貼上和弦進行</b>
          <span>網路上或 AI 給的和弦都可以</span>
        </button>
        <button type="button" className={`entr-btn ${open ? 'is-on' : ''}`} aria-expanded={open} aria-controls="entr-starters" onClick={() => setOpen((o) => !o)}>
          <I>
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
          </I>
          <b>從常見進行開始</b>
          <span>先套一組，再慢慢改</span>
        </button>
      </div>
      {open && (
        <div id="entr-starters" className="entr-starters">
          {starters}
        </div>
      )}
      <button type="button" className="btn btn-sm btn-ghost entr-example" onClick={onExample}>
        載入範例聽聽看
      </button>
    </div>
  );
}
