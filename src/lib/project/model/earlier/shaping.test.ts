import { describe, expect, it } from 'vitest';
import * as Y from 'yjs';
import { EarlierForm, FORM } from '../form';
import { needsMigration } from '../migrate';
import { Project } from '../project.svelte';
import { PROJECT } from '../types';
import { CAPTIONS } from './fixtures';
import { shapingOf } from './shaping';
import { oldState, shapedState } from './testing';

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

describe('a project of v0.3.3', () => {
  const state = Uint8Array.from(atob(CAPTIONS.state), (c) => c.charCodeAt(0));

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
    // An editor of this version cannot show the block, and would take it out with its words.
    const doc = new Y.Doc();
    Y.applyUpdate(doc, state);
    const [id, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(([one]) => one !== PROJECT)!;
    const unknown = new Y.XmlElement('of-another-program');
    unknown.insert(0, [new Y.XmlText('Words')]);
    (n.get('body') as Y.XmlFragment).insert(0, [unknown]);
    expect(() => shapingOf('Captions', Y.encodeStateAsUpdate(doc), [])).toThrow(id);
  });
});
