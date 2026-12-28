/** Projects made for the tests, beside those that earlier versions wrote (`fixtures.ts`). */

import * as Y from 'yjs';
import { Project } from '../project.svelte';
import { fillTitle } from '../text';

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
