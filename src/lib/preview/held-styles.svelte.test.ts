import { describe, expect, it, vi } from 'vitest';
import type { DocumentFormat, StyleSummary } from '$lib/api/documents';
import { format as manuscript } from '$lib/api/contract.generated';
import type { TemplateSummary } from '$lib/api/templates';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';

/** What the core says each type comes to: the plain document by author and date, a journal by numbers. */
const comeTo: Record<string, DocumentFormat> = {
  plain: { ...structuredClone(manuscript), id: 'plain', name: 'Plain document', style: 'harvard' },
  journal: { ...structuredClone(manuscript), id: 'journal', name: 'Journal', style: 'ieee' },
};
/** The styles of this computer, and what each says, which a test may change. */
const computer: Record<string, string> = {
  harvard: '<style>Harvard</style>',
  ieee: '<style>IEEE</style>',
  mla: '<style>MLA</style>',
};
const summary = (id: string): StyleSummary => ({
  id,
  title: id.toUpperCase(),
  kind: 'author-date',
  own: false,
  bibliography: true,
});

// The tests run with the server's Svelte, in which nothing is followed;
// here the watcher of an open project is what is tested, so the browser's.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);
const { flushSync } = await import('svelte');

vi.mock('$lib/api/templates', async (original) => ({
  ...(await original<object>()),
  templatesList: async (): Promise<Partial<TemplateSummary>[]> => [
    { id: 'plain', group: 'plain' },
    { id: 'journal', group: 'journal' },
  ],
  templatesPlainChanges: async () => null,
  templatesComeTo: async (id: string) => structuredClone(comeTo[id]),
  templatesGet: async (id: string) => ({ id }),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<object>()),
  stylesList: async () => Object.keys(computer).map(summary),
  stylesRead: async (id: string) => computer[id],
  toolsInfo: async () => ({ tools: {}, resources: '' }),
}));

const { holdStyles, styleChosen, stylesUsed } = await import('./held-styles.svelte');
const { documents } = await import('./documents.svelte');

/** Lets what was asked of the mocked core arrive, and what follows it run. */
async function settled() {
  for (let i = 0; i < 6; i++) {
    await new Promise((done) => setTimeout(done, 0));
    flushSync();
  }
}

function project() {
  const p = new Project(null);
  p.begin('Wrath');
  return p;
}

const cite = (p: Project) =>
  p.transact(() => p.yRefs.set('r1', { id: 'r1', key: 'nagy1979', type: 'book' } as never));

describe('the styles a project uses', () => {
  it('are those its look comes to at the top and at every element with a type or a look of its own', async () => {
    await documents.load();
    const p = project();
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const b = p.addChild(PROJECT, { title: 'B' })!;
    p.addChild(PROJECT, { title: 'C' });
    p.setDocument(a, { template: 'journal' });
    p.setDocument(b, { look: { style: 'mla' } });
    expect([...(await stylesUsed(p))].sort()).toEqual(['harvard', 'ieee', 'mla']);
  });
});

describe('the styles a project holds (record 0183)', () => {
  it('are none where it cites nothing and nothing was chosen', async () => {
    const p = project();
    const stop = holdStyles(p);
    await settled();
    expect(p.styles).toEqual([]);
    stop();
  });

  it('are taken as the computer has them when it cites, and not replaced when the computer’s change', async () => {
    const p = project();
    const stop = holdStyles(p);
    await settled();
    cite(p);
    await settled();
    expect(p.styleCopy('harvard')).toEqual({
      id: 'harvard',
      title: 'HARVARD',
      xml: '<style>Harvard</style>',
    });
    computer.harvard = '<style>Harvard, a later version</style>';
    await documents.reload();
    await settled();
    expect(p.styleCopy('harvard')?.xml).toBe('<style>Harvard</style>');
    stop();
    computer.harvard = '<style>Harvard</style>';
  });

  it('take a style chosen while it is open, though it cites nothing', async () => {
    const p = project();
    const stop = holdStyles(p);
    await settled();
    p.setDocument(PROJECT, { look: { style: 'mla' } });
    await settled();
    expect(p.styles.map((s) => s.id)).toEqual(['mla']);
    stop();
  });

  it('take the style chosen anew, and let go of those no longer named', async () => {
    const p = project();
    cite(p);
    p.keepStyle({ id: 'harvard', title: 'Harvard', xml: '<style>Harvard, as it was</style>' });
    p.keepStyle({ id: 'ieee', title: 'IEEE', xml: '<style>IEEE</style>' });
    // The same style chosen again: taken as the computer has it now; the other goes.
    await styleChosen(p, 'harvard');
    expect(p.styles.map((s) => [s.id, s.xml])).toEqual([['harvard', '<style>Harvard</style>']]);
    // Another chosen at the top: it is taken, and the first goes.
    p.setDocument(PROJECT, { look: { style: 'mla' } });
    await styleChosen(p, 'mla');
    expect(p.styles.map((s) => s.id)).toEqual(['mla']);
  });

  it('are not taken where the computer lacks the style, and the project is set as it holds it', async () => {
    const p = project();
    cite(p);
    p.setDocument(PROJECT, { look: { style: 'theirs' } });
    await styleChosen(p, 'theirs');
    expect(p.styleCopy('theirs')).toBeUndefined();
    const { styleAsked } = await import('./documents.svelte');
    expect(styleAsked(p, 'theirs')).toEqual({ style: 'theirs' });
    p.keepStyle({ id: 'theirs', title: 'Theirs', xml: '<style>Theirs</style>' });
    expect(styleAsked(p, 'theirs')).toEqual({ style: 'theirs', styleXml: '<style>Theirs</style>' });
    expect(documents.styleOf(p, 'theirs')).toMatchObject({ id: 'theirs', title: 'Theirs' });
  });
});
