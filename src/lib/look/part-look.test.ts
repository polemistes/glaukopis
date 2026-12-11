import { describe, expect, it } from 'vitest';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import { lookUi } from './look.svelte';
import { openPartLook, partLook } from './part-look';

/** A document with one element of a part, and the element. */
function withPart(kind: string | null | ((p: Project) => string)) {
  const p = new Project(null);
  p.begin('Wrath');
  const id = p.addChild(PROJECT, { title: 'One' })!;
  p.setKind([id], typeof kind === 'function' ? kind(p) : kind);
  return { p, id };
}
const own = (basedOn: string) => (p: Project) =>
  p.createKind({ name: 'Author’s note', colour: 'rose', template: '', begins: '', basedOn })!;

describe('what is asked of Look for the part of an element', () => {
  it('is the part at the top with its rows, for the document, as a chip of the pages asks it', () => {
    for (const part of ['abstract', 'title-page', 'contents', 'appendix']) {
      const { p, id } = withPart(part);
      expect(partLook(p, id)).toEqual({ section: 'contents', what: `part:${part}`, of: id });
    }
  });

  it('is the bibliography by its own name, whose rows are its own', () => {
    const { p, id } = withPart('bibliography');
    expect(partLook(p, id)).toEqual({
      section: 'notes',
      at: 'bibliography',
      what: 'bibliography',
      of: id,
    });
  });

  it('is of a part of one’s own what it is in the document, and the parts where it is nothing there', () => {
    const based = withPart(own('front-section'));
    expect(partLook(based.p, based.id)?.what).toBe('part:front-section');
    const plain = withPart(own(''));
    expect(partLook(plain.p, plain.id)).toEqual({ section: 'contents', of: plain.id });
  });

  it('is nothing where the element has no part, and Look is not asked', () => {
    const { p, id } = withPart(null);
    const asked = lookUi.asked;
    expect(partLook(p, id)).toBeNull();
    openPartLook(p, id);
    expect(lookUi.asked).toBe(asked);
    p.setKind([id], 'abstract');
    openPartLook(p, id);
    expect(lookUi.asked).toBe(asked + 1);
    expect(lookUi.request.what).toBe('part:abstract');
  });
});
