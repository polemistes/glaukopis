import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { pointedByCursor } from './pointed';

describe('what the cursor points at in the text of a document', () => {
  const p = new Project(null);
  p.begin('Wrath');
  const a = p.addChild(PROJECT, { title: 'A', body: 'Text of A.' })!;
  const a1 = p.addChild(a, { title: 'A1', body: 'Text.' })!;
  const b = p.addChild(PROJECT, { title: 'B' })!;
  p.setExcluded(b, true);

  it('is a heading of the level the document prints the name at, or the title at the top', () => {
    expect(pointedByCursor(p, PROJECT, { kind: 'title', element: a, paragraph: 'text' })).toBe(
      'heading:1',
    );
    expect(pointedByCursor(p, PROJECT, { kind: 'title', element: a1, paragraph: 'text' })).toBe(
      'heading:2',
    );
    expect(pointedByCursor(p, a, { kind: 'title', element: a1, paragraph: 'text' })).toBe(
      'heading:1',
    );
    expect(
      pointedByCursor(p, PROJECT, { kind: 'title', element: PROJECT, paragraph: 'text' }),
    ).toBe('front');
  });

  it('is the kind of the paragraph, text, or a note', () => {
    expect(pointedByCursor(p, PROJECT, { kind: 'body', element: a1, paragraph: 'quote' })).toBe(
      'kind:quote',
    );
    expect(pointedByCursor(p, PROJECT, { kind: 'body', element: a1, paragraph: 'text' })).toBe(
      'text',
    );
    expect(pointedByCursor(p, PROJECT, { kind: 'note', element: a1, paragraph: 'text' })).toBe(
      'note',
    );
  });

  it('is nothing outside the document, or in what it leaves out', () => {
    expect(pointedByCursor(p, a, { kind: 'title', element: b, paragraph: 'text' })).toBeNull();
    expect(pointedByCursor(p, PROJECT, { kind: 'body', element: b, paragraph: 'text' })).toBeNull();
    expect(pointedByCursor(p, PROJECT, { kind: 'body', paragraph: 'text' })).toBeNull();
  });
});
