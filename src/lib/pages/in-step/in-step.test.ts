import { describe, expect, it } from 'vitest';
import type { MapBox, PageMap } from '$lib/api/pages';
import { Project } from '$lib/project/model/project.svelte';
import { PROJECT } from '$lib/project/model/types';
import {
  foundTold,
  inStepCandidates,
  inStepIn,
  inStepOf,
  inStepOn,
  isInStep,
  keepInStep,
  letInStepGo,
  waysTold,
} from './in-step';

/** A document of a speech, its translation, a commentary with a note under it, and one left out. */
function document() {
  const project = new Project(null);
  project.begin('The speech');
  const add = (over: string, title: string) =>
    project.addChild(over, { title, body: `What ${title} says, in a few words.` })!;
  const [speech, translation, commentary] = ['The speech', 'The translation', 'Commentary'].map(
    (title) => add(PROJECT, title),
  );
  const note = add(commentary, 'A note');
  const out = add(PROJECT, 'Left out');
  project.setExcluded(out, true);
  return { project, speech, translation, commentary, note, out };
}

/** The halves of ties with no place in an element, as the document has them. */
const halves = (project: Project, element: string) =>
  project.adjustmentsOf(element).filter(isInStep);

/** One step of undo, as the bar makes it. */
function change(project: Project, what: () => void) {
  project.checkpoint();
  project.transact(what);
  project.checkpoint();
}

const box = (carries: MapBox['carries'], said?: string, more: Partial<MapBox> = {}): MapBox => ({
  name: said ?? carries,
  carries,
  ...(said ? { said } : {}),
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  things: [],
  ...more,
});

const map = (...boxes: MapBox[]) => ({ boxes }) as unknown as PageMap;

describe('two texts kept in step all through', () => {
  it('are two halves, one in each, with the same tie and the ways in their order', () => {
    const { project, speech, translation } = document();
    keepInStep(project, PROJECT, translation, speech, ['paragraphs', 'numbers']);
    const [a] = halves(project, translation);
    const [b] = halves(project, speech);
    expect(a.said).toEqual({ tie: a.said.tie, with: speech, ways: ['numbers', 'paragraphs'] });
    expect(b.said).toEqual({ tie: a.said.tie, with: translation, ways: ['numbers', 'paragraphs'] });
    expect(typeof a.said.tie).toBe('string');
    expect(inStepOf(project, PROJECT, translation)).toEqual([
      {
        with: speech,
        tie: a.said.tie,
        ways: ['numbers', 'paragraphs'],
        halves: [a.id, b.id],
      },
    ]);
    expect(inStepOf(project, PROJECT, speech)[0].with).toBe(translation);
  });

  it('keep their tie and halves as a way is added or taken off, and both go with the last', () => {
    const { project, speech, translation } = document();
    keepInStep(project, PROJECT, speech, translation, ['numbers']);
    const before = inStepOf(project, PROJECT, speech)[0];
    keepInStep(project, PROJECT, translation, speech, ['numbers', 'evenly']);
    const after = inStepOf(project, PROJECT, speech)[0];
    expect([after.tie, after.ways]).toEqual([before.tie, ['numbers', 'evenly']]);
    expect(halves(project, speech).map((one) => one.id)).toEqual([before.halves[0]]);
    keepInStep(project, PROJECT, speech, translation, []);
    expect([halves(project, speech), halves(project, translation)]).toEqual([[], []]);
  });

  it('keep what else a half says, as that the two stand on the same page', () => {
    const { project, speech, translation } = document();
    keepInStep(project, PROJECT, speech, translation, ['numbers']);
    const [id] = inStepOf(project, PROJECT, speech)[0].halves;
    const said = halves(project, speech)[0].said;
    project.adjust(speech, { on: 'tie', said: { ...said, pages: 'same' } }, id);
    keepInStep(project, PROJECT, speech, translation, ['numbers', 'paragraphs']);
    expect(halves(project, speech)[0].said.pages).toBe('same');
  });

  it('are made and let go in one step of undo each', () => {
    const { project, speech, translation } = document();
    change(project, () => keepInStep(project, PROJECT, speech, translation, ['paragraphs']));
    change(project, () => letInStepGo(project, halves(project, translation)[0]));
    expect(inStepOf(project, PROJECT, speech)).toEqual([]);
    project.undo();
    expect(inStepOf(project, PROJECT, speech).map((one) => one.ways)).toEqual([['paragraphs']]);
    expect(halves(project, translation)).toHaveLength(1);
    project.undo();
    expect([halves(project, speech), halves(project, translation)]).toEqual([[], []]);
  });

  it('are not told by a half whose other half is not there, which goes when the two are kept in step anew', () => {
    const { project, speech, translation } = document();
    project.adjust(speech, {
      on: 'tie',
      said: { tie: 'gone', with: translation, ways: ['numbers'] },
    });
    expect(inStepOf(project, PROJECT, speech)).toEqual([]);
    keepInStep(project, PROJECT, speech, translation, ['evenly']);
    expect(halves(project, speech).map((one) => one.said.tie)).not.toContain('gone');
    expect(halves(project, speech)).toHaveLength(1);
  });

  it('are told of a tie made by hand at a word, which has a place, as no half of them', () => {
    expect(isInStep({ on: 'tie' })).toBe(true);
    expect(isInStep({ on: 'tie', from: { steps: [{ block: 0 }], at: 3 } })).toBe(false);
    expect(isInStep({ on: 'paragraph' })).toBe(false);
  });

  it('are with several, the first in the order of the document', () => {
    const { project, speech, translation, commentary } = document();
    keepInStep(project, PROJECT, translation, commentary, ['numbers']);
    keepInStep(project, PROJECT, translation, speech, ['paragraphs']);
    expect(inStepOf(project, PROJECT, translation).map((one) => one.with)).toEqual([
      speech,
      commentary,
    ]);
  });
});

describe('the texts that a text can be in step with', () => {
  it('are those other boxes contain, printed in the text or not, and those of the running text on the page, not itself nor what is over or under it', () => {
    const { project, speech, translation, commentary, note, out } = document();
    const about = {
      project,
      at: PROJECT,
      boxed: {
        [speech]: [12, 96],
        [translation]: [13, 97],
        [note]: [14, 14],
        [out]: [3, 3],
      } as Record<string, [number, number]>,
    };
    const running = box('text', undefined, {
      things: [{ place: { element: commentary, steps: [] } }] as unknown as MapBox['things'],
    });
    expect(inStepCandidates(about, translation, map(running))).toEqual([
      speech,
      commentary,
      note,
      out,
    ]);
    expect(inStepCandidates(about, note, map(running))).toEqual([speech, translation, out]);
    expect(inStepCandidates(about, translation, null)).toEqual([speech, note, out]);
  });

  it('are those it is in step with, whatever boxes they have', () => {
    const { project, speech, translation, commentary } = document();
    keepInStep(project, PROJECT, translation, commentary, ['numbers']);
    const about = { project, at: PROJECT, boxed: { [speech]: [12, 96] as [number, number] } };
    expect(inStepCandidates(about, translation, null)).toEqual([speech, commentary]);
  });
});

describe('what is told of two texts in step', () => {
  it('is what each way found, the paragraphs of the box first', () => {
    const found = { numbers: 125, paragraphs: [73, 39] as [number, number], byHand: 3 };
    expect(foundTold('numbers', found)).toBe('125 inline numbers in both');
    expect(foundTold('paragraphs', found)).toBe('73 paragraphs and 39');
    expect(foundTold('evenly', found)).toBe('3 ties made by hand');
    const none = { numbers: 0, paragraphs: [1, 0] as [number, number], byHand: 1 };
    expect(foundTold('numbers', none)).toBe('No inline numbers in both');
    expect(foundTold('paragraphs', none)).toBe('One paragraph and 0');
    expect(foundTold('evenly', none)).toBe('One tie made by hand');
    expect(waysTold(['numbers', 'evenly'])).toBe('same inline numbers, evenly between the ties');
  });

  it('is each pair with a box on the page once, of the element whose box comes first', () => {
    const { project, speech, translation, commentary } = document();
    keepInStep(project, PROJECT, speech, translation, ['numbers']);
    keepInStep(project, PROJECT, commentary, translation, ['paragraphs']);
    const page = map(box('element', translation), box('element', speech), box('text'));
    const told = inStepOn(project, PROJECT, page);
    expect(told.map((one) => [one.element, one.with])).toEqual([
      [translation, speech],
      [translation, commentary],
    ]);
    expect(inStepOn(project, PROJECT, map(box('element', speech)))).toHaveLength(1);
    expect(inStepOn(project, PROJECT, null)).toEqual([]);
    // Of the whole document, each once too.
    expect(inStepIn(project, PROJECT).map((one) => [one.element, one.with])).toEqual([
      [speech, translation],
      [translation, commentary],
    ]);
  });
});
