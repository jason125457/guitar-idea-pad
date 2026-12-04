import { useCallback, useEffect, useRef, useState } from 'react';
import type { Idea } from '../core';

const LIMIT = 100;
/** 同一種連續修改（例如打歌名）在這段時間內算同一步 */
const MERGE_MS = 1500;

/**
 * 這首歌的編輯紀錄：每次修改都記下修改前的樣子，Ctrl／⌘＋Z 一步一步退回、Ctrl／⌘＋Shift＋Z 或 Ctrl＋Y 再做一次。
 * 只看目前這首歌（換歌就重來）；其他分頁同步過來的修改也會記成一步，退回時不會遺失之後的版本（可以再做一次）。
 */
export function useHistory(idea: Idea, apply: (next: Idea) => void) {
  const h = useRef({
    past: [] as Idea[],
    future: [] as Idea[],
    prev: idea,
    /** 下一次變化是 undo／redo 造成的，不要記 */
    skip: false,
    /** 下一次修改的種類；同一種在 MERGE_MS 內連續發生就併成一步 */
    mergeKey: '',
    lastKey: '',
    lastAt: 0,
  });
  const [, setTick] = useState(0);

  useEffect(() => {
    const s = h.current;
    if (idea === s.prev) return;
    if (s.skip) {
      s.skip = false;
    } else {
      const now = Date.now();
      const merge = s.mergeKey !== '' && s.mergeKey === s.lastKey && now - s.lastAt < MERGE_MS && s.past.length > 0;
      if (!merge) {
        s.past.push(s.prev);
        if (s.past.length > LIMIT) s.past.shift();
      }
      s.future = [];
      s.lastKey = s.mergeKey;
      s.lastAt = now;
    }
    s.mergeKey = '';
    s.prev = idea;
    setTick((t) => t + 1);
  }, [idea]);

  /** 接下來這次修改屬於哪一種連續修改（例如 'title'），讓打字不會每個字一步 */
  const mark = useCallback((key: string) => {
    h.current.mergeKey = key;
  }, []);

  const go = (from: Idea[], to: Idea[]): Idea | undefined => {
    const s = h.current;
    const target = from.pop();
    if (!target) return undefined;
    to.push(s.prev);
    s.skip = true;
    s.lastKey = '';
    const next = { ...target, updatedAt: Date.now() };
    apply(next);
    return target;
  };

  return {
    canUndo: h.current.past.length > 0,
    canRedo: h.current.future.length > 0,
    /** 退回上一步；回傳退回到的版本（沒有可退的就是 undefined） */
    undo: () => go(h.current.past, h.current.future),
    redo: () => go(h.current.future, h.current.past),
    /** 上一步是不是 before（「復原」提示確認自己還是最近一步） */
    isLast: (before: Idea) => h.current.past[h.current.past.length - 1] === before,
    mark,
  };
}
