import { describe, expect, it } from 'vitest';
import * as contract from '$lib/api/contract.generated';
import type { PartKindEntry } from '$lib/api/templates';
import { Project } from './model/project.svelte';
import { PROJECT } from './model/types';
import {
  PARTS,
  isCatalogueKind,
  kindLabel,
  partOf,
  partsMenu,
  partsOffered,
  placeOf,
} from './parts';
import type { MenuItem } from '$lib/ui/menu.svelte';

function project(): Project {
  const p = new Project(null);
  p.begin('Wrath');
  return p;
}

describe('the catalogue of the kinds that make a document', () => {
  it('is the same as the core has it: the ids, groups and places', () => {
    // The core's catalogue reaches the contract when its test is run; until
    // then there is nothing to compare with.
    const core = (contract as Record<string, unknown>).partKinds as PartKindEntry[] | undefined;
    if (!core) {
      console.warn('parts: the contract has no partKinds yet; the catalogue is not compared');
      return;
    }
    const theirs = core
      .map((k) => [k.id, k.group, k.place])
      .sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    const ours = PARTS.map((k) => [k.id, k.group, k.place]).sort((a, b) =>
      String(a[0]).localeCompare(String(b[0])),
    );
    expect(ours).toEqual(theirs);
  });

  it('has every part in a group that is listed, and names it', () => {
    const groups = ['front', 'back', 'cover'];
    for (const kind of PARTS) {
      expect(groups, kind.id).toContain(kind.group);
      expect(kind.label(), kind.id).not.toMatch(/^parts-/);
    }
    expect(isCatalogueKind('abstract')).toBe(true);
    expect(isCatalogueKind('project')).toBe(false);
    expect(isCatalogueKind(null)).toBe(false);
  });

  it('offers every part, those a type suggests first in the type’s order, then the others in the catalogue’s', () => {
    const { suggested, others } = partsOffered(['bibliography', 'abstract', 'nobody', 'abstract']);
    // An id the catalogue does not have, and one named twice, are passed over.
    expect(suggested.map((p) => p.id)).toEqual(['bibliography', 'abstract']);
    expect(others.map((p) => p.id)).toEqual(
      PARTS.map((p) => p.id).filter((id) => id !== 'bibliography' && id !== 'abstract'),
    );
    expect(suggested.length + others.length).toBe(PARTS.length);
    // A type that suggests none leaves the whole catalogue, in its order.
    expect(partsOffered([]).suggested).toEqual([]);
    expect(partsOffered([]).others).toEqual([...PARTS]);
  });

  it('makes one menu of them, a separator only between the two lists', () => {
    const entry = (p: { id: string }): MenuItem => ({ label: p.id, action: () => {} });
    const labels = (items: MenuItem[]) =>
      items.map((i) => ('label' in i ? i.label : i.kind === 'separator' ? '---' : '?'));
    const some = labels(partsMenu(['contents', 'title-page'], entry));
    expect(some.slice(0, 3)).toEqual(['contents', 'title-page', '---']);
    expect(some).toHaveLength(PARTS.length + 1);
    // Nothing suggested: no separator to open the menu with.
    const none = labels(partsMenu([], entry));
    expect(none).toEqual(PARTS.map((p) => p.id));
    // Everything suggested: none at its end.
    const all = labels(
      partsMenu(
        PARTS.map((p) => p.id),
        entry,
      ),
    );
    expect(all).toEqual(PARTS.map((p) => p.id));
  });

  it('says which part of the catalogue an element is set as, whatever its label', () => {
    const p = project();
    const note = p.createKind({ name: "Author's note", colour: 'teal', template: '' })!;
    const one = p.addChild(PROJECT, { title: 'One' })!;
    const two = p.addChild(PROJECT, { title: 'Two' })!;
    p.setKind([one, two], note);
    p.setAs([one], 'appendix');
    p.setAs([two], 'chapter');
    expect(partOf(p, one)?.id).toBe('appendix');
    expect(placeOf(p, one)).toBe('back');
    // A level, or an other part of the writer's own, is no part of the catalogue.
    expect(partOf(p, two)).toBeNull();
    expect(placeOf(p, two)).toBeNull();
    expect(partOf(p, null)).toBeNull();
  });

  it('labels an element by a label of the project in its colour, and by nothing else', () => {
    const p = project();
    const character = p.createKind({ name: 'Character', colour: 'rose', template: '' })!;
    expect(kindLabel(p, character)).toEqual({ name: 'Character', colour: 'rose' });
    expect(kindLabel(p, 'abstract')).toBeNull();
    expect(kindLabel(p, 'nobody')).toBeNull();
    expect(kindLabel(p, null)).toBeNull();
  });
});
