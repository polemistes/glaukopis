import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { labelOf, labelShown } from '$lib/project/model/schema';
import { writeBody } from '$lib/project/model/blocks';
import { Project } from '$lib/project/model/project.svelte';
import { readBody } from '$lib/project/model/text';
import type { Block } from '$lib/api/text';
import { PROJECT } from '$lib/project/model/types';
import {
  labelChoices,
  labelChosen,
  labelWritten,
  NEW_LABEL,
  AS_FOR_ALL,
  ownLabelsIn,
} from './labels';

const HASH = 'a'.repeat(64);
const figure = (id: string, label?: string | null): Block => ({
  kind: 'figure',
  id,
  file: HASH,
  extension: 'png',
  name: `${id}.png`,
  caption: [],
  alt: '',
  width: 100,
  ...(label === undefined ? {} : { label }),
});

describe('a label as it is kept', () => {
  it('is null as for all, empty for none, or the name of a label', () => {
    expect(labelOf({ label: null }, 'figure')).toBeNull();
    expect(labelOf({ label: '' }, 'figure')).toBe('');
    expect(labelOf({ label: 'Map' }, 'figure')).toBe('Map');
    // What is said now is read before how an earlier version said it.
    expect(labelOf({ label: '', numbered: true }, 'table')).toBe('');
  });

  it('is read from numbered as an earlier version wrote it: yes is the label of the kind, no is none, but of a formula as for all', () => {
    expect(labelOf({ numbered: true }, 'figure')).toBe('figure');
    expect(labelOf({ numbered: 'true' }, 'table')).toBe('table');
    expect(labelOf({ numbered: false }, 'figure')).toBe('');
    expect(labelOf({ numbered: true }, 'equation')).toBe('equation');
    expect(labelOf({ numbered: false }, 'equation')).toBeNull();
    expect(labelOf({}, 'table')).toBeNull();
  });

  it('is read from HTML, as it is written now and as it was written before', () => {
    const el = (html: string) => {
      const div = document.createElement('div');
      div.innerHTML = html;
      return div.firstElementChild as HTMLElement;
    };
    expect(labelShown(el('<figure data-label="Map"></figure>'), 'figure')).toBe('Map');
    expect(labelShown(el('<figure data-label=""></figure>'), 'figure')).toBe('');
    expect(labelShown(el('<figure></figure>'), 'figure')).toBeNull();
    expect(labelShown(el('<figure data-numbered></figure>'), 'table')).toBe('table');
    expect(labelShown(el('<figure data-unnumbered></figure>'), 'figure')).toBe('');
  });

  it('is read from the project as an earlier version wrote it, and written as a label alone', () => {
    const body = new Y.Doc().getXmlFragment('body');
    const old = (name: string, numbered: boolean) => {
      const node = new Y.XmlElement(name);
      if (name === 'figure') node.setAttribute('file', HASH);
      if (name === 'equation') node.setAttribute('tex', 'x = 1');
      node.setAttribute('numbered', numbered as unknown as string);
      return node;
    };
    body.insert(0, [
      old('figure', true),
      old('figure', false),
      old('equation', true),
      old('equation', false),
    ]);
    const read = readBody(body);
    expect(read.map((b) => ('label' in b ? b.label : null))).toEqual([
      'figure',
      '',
      'equation',
      null,
    ]);
    // Written again, it says its label and nothing of a number.
    const again = new Y.Doc().getXmlFragment('body');
    writeBody(again, read);
    const nodes = again.toArray() as Y.XmlElement[];
    expect(nodes.map((n) => n.getAttribute('label') ?? null)).toEqual([
      'figure',
      '',
      'equation',
      null,
    ]);
    expect(nodes.some((n) => n.getAttribute('numbered') !== undefined)).toBe(false);
  });
});

describe('the labels chosen among', () => {
  it('of an image: none, Figure, Table, those of the document, and a new one; as for all first where all have one', () => {
    const { options, chosen } = labelChoices('figure', null, '', ['Plate', 'Map']);
    expect(options.map((o) => o.value)).toEqual(['', 'figure', 'table', 'Map', 'Plate', NEW_LABEL]);
    // As for all is none where all have none, and shown so.
    expect(chosen).toBe('');
    const all = labelChoices('figure', null, 'figure', []);
    expect(all.options[0]).toEqual({ value: AS_FOR_ALL, label: 'As for all images: Figure' });
    expect(all.chosen).toBe(AS_FOR_ALL);
    expect(labelChoices('figure', '', 'figure', []).chosen).toBe('');
    // A label of its own is among them though the document has it nowhere else.
    expect(labelChoices('table', 'Plan', '', []).options.map((o) => o.value)).toContain('Plan');
  });

  it('of a formula: its number or none', () => {
    expect(labelChoices('equation', null, '', []).options.map((o) => o.label)).toEqual([
      'Numbered',
      'Not numbered',
    ]);
    expect(labelChoices('equation', null, 'equation', []).options[0].label).toBe(
      'As for all formulas: Numbered',
    );
  });

  it('is kept as it was chosen, with as for all as nothing', () => {
    expect(labelChosen(AS_FOR_ALL)).toBeNull();
    expect(labelChosen('')).toBe('');
    expect(labelChosen('Map')).toBe('Map');
  });

  it('written anew, is a name; Figure written is the label of the program', () => {
    expect(labelWritten('  Map ')).toBe('Map');
    expect(labelWritten('Plate   of  the sea')).toBe('Plate of the sea');
    expect(labelWritten('figure')).toBe('figure');
    expect(labelWritten('Table')).toBe('table');
    expect(labelWritten('  ')).toBeNull();
  });

  it('of the writer’s own are found in the texts of the document', () => {
    const p = new Project(null);
    p.begin('The sea');
    const a = p.addChild(PROJECT, { title: 'A' })!;
    const b = p.addChild(PROJECT, { title: 'B' })!;
    p.transact(() => {
      writeBody(p.fragment(a, 'body')!, [figure('f1', 'Map'), figure('f2', 'figure')]);
      writeBody(p.fragment(b, 'body')!, [
        figure('f3', ''),
        figure('f4', 'Plate'),
        figure('f5', 'Map'),
      ]);
    });
    p.checkpoint();
    expect(ownLabelsIn(p, PROJECT)).toEqual(['Map', 'Plate']);
  });
});
