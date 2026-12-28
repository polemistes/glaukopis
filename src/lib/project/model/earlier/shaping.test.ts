import { describe, expect, it, vi } from 'vitest';
import * as Y from 'yjs';
import { EarlierForm, FORM } from '../form';
import { needsMigration } from '../migrate';
import { Project } from '../project.svelte';
import { PROJECT } from '../types';
import { CAPTIONS } from './fixtures';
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
