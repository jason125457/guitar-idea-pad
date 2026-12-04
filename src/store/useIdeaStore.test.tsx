// @vitest-environment jsdom
// 存檔失敗時不能把修改丟掉：放回待存清單，過一下自動重試。
import 'fake-indexeddb/auto';
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { listIdeas } from './db';
import { useIdeaStore } from './useIdeaStore';

const fail = { n: 0 };
vi.mock('./db', async (orig) => {
  const real = await orig<typeof import('./db')>();
  return {
    ...real,
    putIdea: vi.fn(async (idea: Parameters<typeof real.putIdea>[0]) => {
      if (fail.n > 0) {
        fail.n -= 1;
        throw new Error('QuotaExceededError');
      }
      return real.putIdea(idea);
    }),
  };
});

describe('useIdeaStore', () => {
  it('keeps an edit whose save failed and writes it on the automatic retry', async () => {
    const { result } = renderHook(() => useIdeaStore());
    await waitFor(() => expect(result.current.ready).toBe(true));

    fail.n = 1;
    act(() => result.current.updateActive((i) => ({ ...i, title: '存不進去的歌名', updatedAt: Date.now() })));
    await waitFor(() => expect(result.current.saveState).toBe('error'));
    expect((await listIdeas()).some((i) => i.title === '存不進去的歌名')).toBe(false);

    // 2 秒後自動重試
    await waitFor(() => expect(result.current.saveState).toBe('saved'), { timeout: 4000 });
    expect((await listIdeas()).some((i) => i.title === '存不進去的歌名')).toBe(true);
  });
});
