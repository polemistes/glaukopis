/**
 * What became of a snippet or a stack, as the document keeps it: a list of
 * plain records, each where something of it went and when.
 */

import * as Y from 'yjs';
import { str } from '$lib/project/model/origins';
import type { Went } from './types';

const WENT = new Set<Went['what']>(['text', 'quotation', 'figure', 'reference', 'file', 'element']);

/** One record of what became of something; none where it is no such record. */
export function wentOf(value: unknown): Went | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  if (!WENT.has(v.what as Went['what']) || typeof v.when !== 'string') return null;
  const went: Went = { what: v.what as Went['what'], when: v.when };
  const project = str(v.project);
  const name = str(v.name);
  const element = str(v.element);
  const called = str(v.called);
  if (project) went.project = project;
  if (name) went.name = name;
  if (element) went.element = element;
  if (called) went.called = called;
  return went;
}

/** The list of what became of something, as the document holds it under `went`; none where it holds no list. */
export function wentsOf(value: unknown): Went[] {
  if (!(value instanceof Y.Array)) return [];
  return (value.toArray() as unknown[]).flatMap((w) => {
    const read = wentOf(w);
    return read ? [read] : [];
  });
}
