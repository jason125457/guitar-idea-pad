import { describe, expect, it } from 'vitest';
import { chordSymbol, parseChordSymbol, shiftChord, substitutesFor } from './index';

const c = (s: string) => parseChordSymbol(s)!;
const G = { tonic: 7, mode: 'major' as const };

describe('substitutesFor', () => {
  it('G 大調裡的 C（IV）：有同功能代理、借用、副屬', () => {
    const subs = substitutesFor(c('C'), G, c('D'));
    const by = (k: string) => subs.filter((s) => s.kind === k).map((s) => chordSymbol(s.chord));
    expect(by('同功能代理')).toContain('Am');
    expect(by('借用和弦')).toEqual(expect.arrayContaining(['Cm', 'Eb', 'F', 'Bb']));
    expect(by('副屬和弦')).toEqual(['A7']);
    expect(subs.some((s) => chordSymbol(s.chord) === 'C')).toBe(false);
  });

  it('七和弦進來，候選也是七和弦', () => {
    const subs = substitutesFor(c('Cmaj7'), G);
    expect(subs.map((s) => chordSymbol(s.chord))).toEqual(expect.arrayContaining(['Am7', 'Cm7', 'Ebmaj7']));
  });

  it('shiftChord 同時移動斜線低音', () => {
    expect(chordSymbol(shiftChord(c('C/E'), 2))).toBe('D/F#');
  });
});
