/**
 * What a thing a PDF holds is called, in the window of *Unclutter file…*
 * (record 0169): a line that can be read for each, by its kind. A comment
 * by its kind and who wrote it, with what is written in it; a link by where
 * it leads; a bookmark by its title; an attached file by its name; a field
 * of a form by its name, with what is written or chosen in it; a script by
 * where it runs, with its code; a field of what the file says of itself by
 * its name, with its value; what a program left by whose it is; the words
 * under a scan by their page. Where it lies is its page.
 */

import type { PdfKind, PdfThing } from '$lib/api/files';
import { t } from '$lib/i18n';
import { fileSize } from '$lib/library/format';

/** A thing as a line: what it is, what is written in it, how large, and its page. */
export interface ThingLine {
  head: string;
  /** What is written in it, where anything is; shown as it is written, its lines kept. */
  text: string | null;
  /** How large it is, in words. */
  size: string | null;
  /** The page it lies on, or leads to, in words. */
  at: string | null;
  /** Whether what is written in it is code, set as code is. */
  code: boolean;
}

const page = (n: number | null) => (n ? t('files-thing-page', { page: n }) : null);

/** Where a script runs, in words. */
function runs(thing: PdfThing): string {
  switch (thing.what) {
    case 'opening':
      return t('files-thing-runs-opening');
    case 'byName':
      return t('files-thing-runs-name', { name: thing.name ?? '' });
    case 'field':
      return t('files-thing-runs-field', { name: thing.name ?? '' });
    case 'onPage':
      return t('files-thing-runs-page', { page: thing.page ?? 0 });
    case 'atMarking':
      return t('files-thing-runs-marking', { page: thing.page ?? 0 });
    case 'document':
      return t('files-thing-runs-document');
    default:
      return t('files-thing-runs-other');
  }
}

/** Where a link leads, in words. */
function leads(thing: PdfThing): string {
  if (thing.what === 'page' && thing.to) return t('files-thing-to-page', { page: thing.to });
  if (thing.what === 'named') return t('files-thing-to-named', { name: thing.text ?? '' });
  if (thing.what === 'file') return t('files-thing-to-file', { name: thing.text ?? '' });
  return thing.text ?? t('files-thing-to-nowhere');
}

/** A thing of a kind as the window lists it. */
export function thingLine(kind: PdfKind, thing: PdfThing): ThingLine {
  const line: ThingLine = { head: '', text: null, size: null, at: page(thing.page), code: false };
  switch (kind) {
    case 'comments': {
      const what = t(`files-thing-${thing.what ?? 'marking'}`);
      return { ...line, head: thing.name ? `${what} · ${thing.name}` : what, text: thing.text };
    }
    case 'links':
      return { ...line, head: leads(thing) };
    case 'bookmarks':
      return { ...line, head: thing.name ?? t('files-thing-untitled'), at: page(thing.to) };
    case 'attached':
      return {
        ...line,
        head: thing.name ?? t('files-thing-untitled'),
        text: thing.text,
        size: thing.bytes !== null ? fileSize(thing.bytes) : null,
      };
    case 'forms':
      return {
        ...line,
        head: thing.name ?? t('files-thing-untitled'),
        text: thing.text ?? t('files-thing-empty'),
      };
    case 'scripts':
      return { ...line, head: runs(thing), text: thing.text, code: true, at: null };
    case 'about':
      return { ...line, head: thing.name ?? 'XMP', text: thing.text };
    case 'programs':
      return {
        ...line,
        head: thing.name ?? t('files-thing-untitled'),
        size: thing.bytes !== null ? fileSize(thing.bytes) : null,
      };
    case 'unseen':
      return { ...line, head: page(thing.page) ?? '', text: thing.text, at: null };
    default:
      return { ...line, head: thing.name ?? '' };
  }
}
