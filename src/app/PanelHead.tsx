import type { ReactNode } from 'react';

type Props = {
  id: string;
  title: ReactNode;
  /** 左上角的「← 回到…」：只有從別的面板跳過來時才有 */
  back?: { label: string; onClick: () => void } | undefined;
  /** 右上角的關閉鈕；aria-label 寫清楚關掉後會回到哪裡 */
  close?: { label: string; onClick: () => void; disabled?: boolean } | undefined;
  /** 標題右邊的附加控制（例如指法風格切換） */
  children?: ReactNode;
};

/** 右側面板共用的標題列：返回、標題、關閉的位置在每個面板都一樣。 */
export function PanelHead({ id, title, back, close, children }: Props) {
  return (
    <div className="ph">
      {back && (
        <button type="button" className="btn btn-sm btn-ghost ph-back" onClick={back.onClick}>
          {back.label}
        </button>
      )}
      <div className="ph-row">
        <h2 id={id} className="ph-title">{title}</h2>
        {children}
        {close && (
          <button type="button" className="btn btn-sm btn-ghost ph-x" onClick={close.onClick} disabled={close.disabled} aria-label={close.label}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
