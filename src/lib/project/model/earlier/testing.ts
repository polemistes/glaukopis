/** Projects made for the tests, beside those that earlier versions wrote (`fixtures.ts`). */

import * as Y from 'yjs';
import { Project } from '../project.svelte';
import { fillTitle } from '../text';
import { PROJECT } from '../types';
import { CAPTIONS } from './fixtures';
import { inShape } from './shaping';

/** The bytes of a project that an earlier version wrote. */
export const stateOf = ({ state }: { state: string }): Uint8Array =>
  Uint8Array.from(atob(state), (c) => c.charCodeAt(0));

/** A project that an earlier version wrote, in the shape of this one. */
export function shapedOf(of: { state: string }): Project {
  const { state, updates } = inShape('', stateOf(of));
  const project = new Project();
  project.load(state, updates);
  return project;
}

/** The first element under the project, which has the texts of `CAPTIONS`. */
export const firstOf = (project: Project): string => project.tree().children.get(PROJECT)![0];

/**
 * A project of v0.3.3 that cannot be brought into shape: an editor of this version cannot show a block that is in it, and
 * would take it out with its words. With the id of the element that has it.
 */
export function strangeState(): { state: Uint8Array; element: string } {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, stateOf(CAPTIONS));
  const [element, n] = [...doc.getMap<Y.Map<unknown>>('nodes')].find(([one]) => one !== PROJECT)!;
  const unknown = new Y.XmlElement('of-another-program');
  unknown.insert(0, [new Y.XmlText('Words')]);
  (n.get('body') as Y.XmlFragment).insert(0, [unknown]);
  return { state: Y.encodeStateAsUpdate(doc), element };
}

/** A project as it was kept before it was one tree: a map with its centre, and nothing else. */
export function oldState(): Uint8Array {
  const doc = new Y.Doc();
  doc.transact(() => {
    const map = new Y.Map<unknown>();
    map.set('name', 'Wrath');
    map.set('root', 'c1');
    map.set('order', 'a0');
    doc.getMap<Y.Map<unknown>>('maps').set('m1', map);
    const node = new Y.Map<unknown>();
    node.set('map', 'm1');
    node.set('parent', null);
    node.set('order', 'a0');
    const title = new Y.XmlFragment();
    node.set('title', title);
    node.set('body', new Y.XmlFragment());
    doc.getMap<Y.Map<unknown>>('nodes').set('c1', node);
    fillTitle(title, 'Wrath');
  });
  return Y.encodeStateAsUpdate(doc);
}

/** A project of this version: brought into shape as it was opened. */
export function shapedState(): Uint8Array {
  const project = new Project();
  project.begin('Peace');
  return Y.encodeStateAsUpdate(project.doc);
}
