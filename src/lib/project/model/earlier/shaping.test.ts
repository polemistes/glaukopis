import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { EarlierForm, FORM } from '../form';
import { needsMigration } from '../migrate';
import { Project } from '../project.svelte';
import { PROJECT } from '../types';
import { CAPTIONS, LINES } from './fixtures';
import { inShape, shapingOf } from './shaping';
import { oldState, shapedState, stateOf, strangeState } from './testing';

describe('a project brought into shape', () => {
  it('as the disk keeps it, gives what it was and the change that shapes it', () => {
    const state = oldState();
    const shaping = shapingOf('Wrath', state, [])!;
    expect(shaping.before).toEqual(state);
    const doc = new Y.Doc();
    Y.applyUpdate(doc, shaping.before);
    expect(needsMigration(doc)).toBe(true);
    Y.applyUpdate(doc, shaping.change);
    expect(needsMigration(doc)).toBe(false);
    expect(doc.getMap('nodes').has(PROJECT)).toBe(true);
  });

  it('is nothing for one in shape, one with nothing in it, and one of a later form', () => {
    expect(shapingOf('Peace', shapedState(), [])).toBeNull();
    expect(shapingOf('New', null, [])).toBeNull();
    const later = new Y.Doc();
    Y.applyUpdate(later, oldState());
    later.getMap('form').set(String(FORM + 1), true);
    expect(shapingOf('Wrath', Y.encodeStateAsUpdate(later), [])).toBeNull();
  });
});

describe('what is stored of a project, as it is read', () => {
  it('is itself where it is in shape, and else what it was with what shapes it after', () => {
    const [shaped, change] = [shapedState(), new Uint8Array([0, 0])];
    expect(inShape('Peace', shaped, [change])).toEqual({ state: shaped, updates: [change] });
    expect(inShape('New', null)).toEqual({ state: null, updates: [] });
    const old = oldState();
    const { before, change: shaping } = shapingOf('Wrath', old, [])!;
    const read = inShape('Wrath', old);
    expect(read.state).toEqual(before);
    expect(read.updates).toHaveLength(1);
    const [one, other] = [new Project(), new Project()];
    one.load(read.state, read.updates);
    other.load(before, [shaping]);
    expect(one.tree()).toEqual(other.tree());
  });
});

describe('a project of v0.3.3', () => {
  const state = stateOf(CAPTIONS);

  it('that this version does not open is one after what is given for it', () => {
    expect(() => new Project().load(state, [])).toThrow(EarlierForm);
    const shaping = shapingOf('Captions', state, [])!;
    expect(shaping.before).toEqual(state);
    const project = new Project();
    project.load(shaping.before, [shaping.change]);
    expect(project.tree().sequence).toHaveLength(2);
    // Another time there is nothing to do.
    expect(shapingOf('Captions', shaping.before, [shaping.change])).toBeNull();
  });

  it('gives nothing to write where it could not be brought forward whole', () => {
    const { state: strange, element } = strangeState();
    expect(() => shapingOf('Captions', strange, [])).toThrow(element);
    // Whoever opens or reads it is told what is said of every document that is not converted.
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => inShape('Captions', strange)).toThrow(EarlierForm);
    expect(said).toHaveBeenCalled();
    said.mockRestore();
  });
});

describe('a project of v0.3.3 on two computers, of which one converts it before the other has sent what was written there', () => {
  const docOf = (...updates: Uint8Array[]) => {
    const doc = new Y.Doc();
    for (const update of updates) Y.applyUpdate(doc, update);
    return doc;
  };
  /** Every run of letters in the texts of a project. */
  const textsIn = (within: Y.XmlFragment | Y.XmlElement): Y.XmlText[] =>
    within
      .toArray()
      .flatMap((part) =>
        part instanceof Y.XmlText ? [part] : part instanceof Y.XmlElement ? textsIn(part) : [],
      );
  const textsOf = (doc: Y.Doc) =>
    [...doc.getMap<Y.Map<unknown>>('nodes').values()].flatMap((n) =>
      ['title', 'body'].flatMap((name) => {
        const text = n.get(name);
        return text instanceof Y.XmlFragment ? textsIn(text) : [];
      }),
    );
  const lettersOf = (doc: Y.Doc) => textsOf(doc).map((text) => text.toString());

  it.each([
    ['captions', CAPTIONS],
    ['numbered lines', LINES],
  ])('keeps every word where each converts its own before the two meet: %s', (_, fixture) => {
    const state = stateOf(fixture);
    const count = textsOf(docOf(state)).length;
    expect(count).toBeGreaterThan(2);
    const converted = shapingOf('First', state, [])!;
    // Something is written into the texts on the second computer: into all of them, and into every other.
    for (const into of [() => true, (at: number) => at % 2 === 0, (at: number) => at % 2 === 1]) {
      const second = docOf(state);
      const late = textsOf(second).flatMap((text, at) => {
        if (!into(at)) return [];
        text.insert(Math.min(2, text.length), `late${at}.`);
        return [`late${at}.`];
      });
      const own = shapingOf('First', Y.encodeStateAsUpdate(second), [])!;
      const met = docOf(own.before, own.change, converted.change);
      const other = docOf(state, converted.change, own.before, own.change);
      const letters = lettersOf(met).join('|');
      expect(late.filter((word) => !letters.includes(word))).toEqual([]);
      expect(lettersOf(other).sort()).toEqual(lettersOf(met).sort());
      // It opens, and nothing is left to do.
      const project = new Project();
      project.load(Y.encodeStateAsUpdate(met), []);
      expect(shapingOf('First', Y.encodeStateAsUpdate(met), [])).toBeNull();
      void project.close();
    }
  });

  it('would lose what was written in a caption if the converted one were taken in first', () => {
    const state = stateOf(CAPTIONS);
    const converted = shapingOf('First', state, [])!;
    const lost = textsOf(docOf(state)).flatMap((_, at) => {
      const second = docOf(state);
      textsOf(second)[at].insert(0, `late${at}`);
      const met = docOf(Y.encodeStateAsUpdate(second), converted.change);
      return lettersOf(met).join('|').includes(`late${at}`) ? [] : [at];
    });
    // This is why the core lets the second computer convert its own first (`converts_first` in `sync/engine.rs`).
    expect(lost).not.toEqual([]);
  });
});
