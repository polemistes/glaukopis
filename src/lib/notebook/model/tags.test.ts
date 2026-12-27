import { describe, expect, it } from 'vitest';
import { cleanTag, compareWords } from './tags';

describe('a tag cleaned', () => {
  it('is trimmed, its spaces made one, a leading # taken away, at most sixty signs', () => {
    expect(cleanTag('  grey   eyed ')).toBe('grey eyed');
    expect(cleanTag('#Homer')).toBe('Homer');
    expect(cleanTag('# Homer')).toBe('Homer');
    expect(cleanTag('##two')).toBe('#two');
    expect(cleanTag('   ')).toBe('');
    expect(cleanTag('#')).toBe('');
    expect(cleanTag('ἀ'.repeat(70))).toBe('ἀ'.repeat(60));
    expect([...cleanTag('😀'.repeat(61))].length).toBe(60);
  });

  it('tags sort as words do, and are told apart as they are written', () => {
    expect(['b', 'Homer', 'a10', 'homer', 'a9', 'Ø'].sort(compareWords)).toEqual([
      'a9',
      'a10',
      'b',
      'Homer',
      'homer',
      'Ø',
    ]);
  });
});
