import { afterEach, describe, expect, it, vi } from 'vitest';

// The style writes each work it is asked for as Pandoc does, in a block `ref-<key>`, in its own
// order, a number in the margin before each; a work it does not have, it leaves out.
const asked = vi.hoisted(() => ({ calls: [] as string[][] }));
vi.mock('$lib/api/documents', () => ({
  styleEntries: vi.fn(async (_style: string, works: { id: string }[]) => {
    const ids = works.map((w) => w.id);
    asked.calls.push(ids);
    const keys: Record<string, string> = {};
    const blocks = ids
      .filter((id) => id !== 'gone')
      .reverse()
      .map((id, n) => {
        keys[id] = `${id.toLowerCase()}1960`;
        return `<div id="ref-${keys[id]}" class="csl-entry"><div class="csl-left-margin">[${n + 1}]</div><div class="csl-right-inline">${id}, A. <em>The Book of ${id}</em>. 1960.</div></div>`;
      });
    return { html: `<div id="refs">${blocks.join('')}</div>`, keys };
  }),
}));
vi.mock('$lib/document/documents.svelte', () => ({
  documents: { plainStyle: async () => 'chicago-author-date' },
}));

const { entriesApart } = await import('$lib/references/written');
const { entries } = await import('./entries.svelte');

afterEach(() => {
  vi.useRealTimers();
  asked.calls = [];
});

describe('the entries of references, as the usual style writes them', () => {
  it('are told apart by the key each work was given, the number in the margin left out', () => {
    const html =
      '<div id="refs"><div id="ref-b" class="csl-entry"><div class="csl-left-margin">[1]</div><div class="csl-right-inline">Bee, <i>Two</i>.</div></div>' +
      '<div id="ref-a" class="csl-entry">Ay, <i>One</i>.</div></div>';
    const apart = entriesApart(html, { w1: 'a', w2: 'b', w3: 'missing' });
    expect(apart.get('w1')).toEqual({ text: 'Ay, One.', html: 'Ay, <i>One</i>.' });
    expect(apart.get('w2')?.text).toBe('Bee, Two.');
    expect(apart.has('w3')).toBe(false);
  });

  it('are asked for once the list rests, in batches, and kept until the work changes', async () => {
    vi.useFakeTimers();
    const works = Array.from({ length: 25 }, (_, i) => ({ id: `W${i}`, modified: 'm1' }));
    entries.want(works.slice(0, 10));
    entries.want(works);
    expect(asked.calls).toEqual([]);
    await vi.advanceTimersByTimeAsync(300);
    // Two batches, not one call a line; the second while nothing new was asked.
    expect(asked.calls.map((c) => c.length)).toEqual([20, 5]);
    expect(entries.of('W3', 'm1')?.text).toBe('W3, A. The Book of W3. 1960.');
    expect(entries.of('W3', 'm2')).toBeUndefined();

    asked.calls = [];
    entries.want([...works, { id: 'W3', modified: 'm2' }, { id: 'gone', modified: 'm1' }]);
    await vi.advanceTimersByTimeAsync(300);
    // Only what changed, or was never asked; what the style does not have is null, not asked again.
    expect(asked.calls).toEqual([['W3', 'gone']]);
    expect(entries.of('gone', 'm1')).toBeNull();
    entries.want([{ id: 'gone', modified: 'm1' }]);
    await vi.advanceTimersByTimeAsync(300);
    expect(asked.calls).toHaveLength(1);
  });
});
