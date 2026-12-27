/**
 * The sources of the notebook as they are said, a line to each thing that is
 * known; what reference of the library a source is made; and what the
 * library's record of a file says of where it came from.
 */

import { itemLabel } from '$lib/editor/base/references.svelte';
import { languages, newTextLanguage, t } from '$lib/i18n';
import type { Place } from '$lib/api/notebook';
import type { Source } from './model/types';

/** A reference in short, as a citation shows it, with its place where it has one. */
function referenceLabel(reference: string, locator?: string, label?: string): string {
  return itemLabel(
    { id: reference, ...(locator ? { locator } : {}), ...(label ? { label } : {}) },
    { language: newTextLanguage() },
  );
}

/** A day, in the language of the interface; nothing where it cannot be read. */
function day(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat(languages.current, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

/** Where on the earth, in degrees north or south and east or west. */
export function placeWords(place: Place): string {
  const degrees = (n: number) =>
    new Intl.NumberFormat(languages.current, { maximumFractionDigits: 4 }).format(Math.abs(n));
  const lat = t(place.lat < 0 ? 'notebook-source-south' : 'notebook-source-north', {
    degrees: degrees(place.lat),
  });
  const lon = t(place.lon < 0 ? 'notebook-source-west' : 'notebook-source-east', {
    degrees: degrees(place.lon),
  });
  return `${lat}, ${lon}`;
}

/** A thing said of a source: its name and its value. */
export interface SourceLine {
  name: string;
  value: string;
}

/**
 * A source as the window of a source shows it, each thing said of it a
 * name and a value: a page its address, title and the day it was read; a
 * reference in short, with its place; a file its name, its own day, when
 * and where it was taken, and the page taken from; words as they are.
 */
export function sourceLines(source: Source): SourceLine[] {
  const lines: [string, string | undefined][] = [];
  switch (source.sort) {
    case 'web':
      lines.push(
        ['notebook-source-url', source.url],
        ['notebook-source-page-title', source.title],
        ['notebook-source-read', day(source.read)],
      );
      break;
    case 'reference':
      lines.push([
        'notebook-source-reference',
        referenceLabel(source.reference, source.locator, source.label),
      ]);
      break;
    case 'file':
      lines.push(
        ['notebook-source-file-name', source.name],
        ['notebook-source-file-changed', day(source.time)],
        ['notebook-source-file-taken', day(source.taken)],
        ['notebook-source-file-where', source.place ? placeWords(source.place) : ''],
        ['notebook-source-place', source.locator],
      );
      break;
    case 'words':
      lines.push(['notebook-source-words', source.words]);
      break;
    case 'element':
      lines.push(
        ['notebook-source-element-project', source.projectName],
        ['notebook-source-element', source.name],
        ['notebook-source-copied', day(source.copied)],
      );
      break;
  }
  return lines
    .filter((l): l is [string, string] => !!l[1]?.trim())
    .map(([name, value]) => ({ name: t(name), value: value.trim() }));
}

/**
 * What the library's record of a file says of where it came from: the
 * address of a page, a reference in short, the words. None for a file,
 * whose record has its path already, and for no source.
 */
export function originOf(source: Source | null): string | null {
  if (!source) return null;
  switch (source.sort) {
    case 'web':
      return source.url;
    case 'reference':
      return referenceLabel(source.reference, source.locator, source.label);
    case 'words':
      return source.words.trim() || null;
    case 'file':
    case 'element':
      return null;
  }
}
