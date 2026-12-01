/**
 * Where a thing came from, for an element of a project and a snippet of
 * Snippets alike: its sources, each kept once in a map of the document and
 * named by what it is the source of, and what is known of how it came
 * (records 0101, 0127, 0142; `docs/plans/a-general-writing-program.md`,
 * *What an element remembers*). What a document holds is read here into
 * what this version knows, and what it does not know is left out.
 */

import type { Place } from '$lib/api/notebook';
import { str } from './origins';

export interface SourceBase {
  id: string;
  /** The reference of the library it has been made, or is. */
  reference?: string;
}

/** A page of the web. */
export interface WebSource extends SourceBase {
  sort: 'web';
  url: string;
  title: string;
  /** When the page was read: an ISO date-time. */
  read: string;
}

/** A reference of the library, with a place in it. */
export interface ReferenceSource extends SourceBase {
  sort: 'reference';
  reference: string;
  /** A place in it: what the locator of a citation takes, and what it counts. */
  locator?: string;
  label?: string;
}

/** A file, as it says of itself. */
export interface FileSource extends SourceBase {
  sort: 'file';
  name: string;
  /** Its own time, when it was last changed. */
  time?: string;
  /** Of a photograph, when it was taken, as it says itself. */
  taken?: string;
  /** Of a photograph, where it was taken. */
  place?: Place;
  /** A place in it, where something was taken from a page of it read in Glaukopis: a page, as a citation's locator takes one. */
  locator?: string;
}

/** Words of the writer's: a broadcast and its day, a place, a person. */
export interface WordsSource extends SourceBase {
  sort: 'words';
  words: string;
}

/**
 * An element of another project, or another tree, that this one was copied
 * from: the project and the element by their ids, with the names they had
 * then, and when the copy was made (record 0142).
 */
export interface ElementSource extends SourceBase {
  sort: 'element';
  project: string;
  /** What the project was called when the copy was made. */
  projectName: string;
  element: string;
  /** What the element was called when the copy was made. */
  name: string;
  /** When the copy was made: an ISO date-time. */
  copied: string;
}

export type Source = WebSource | ReferenceSource | FileSource | WordsSource | ElementSource;

/** A source to be made: all but its id. */
export type NewSource =
  | Omit<WebSource, 'id'>
  | Omit<ReferenceSource, 'id'>
  | Omit<FileSource, 'id'>
  | Omit<WordsSource, 'id'>
  | Omit<ElementSource, 'id'>;

/** A change to a source: what is given is set, what is given as undefined is taken away. Its sort stays. */
export type SourceChange =
  | Partial<Omit<WebSource, 'id' | 'sort'>>
  | Partial<Omit<ReferenceSource, 'id' | 'sort'>>
  | Partial<Omit<FileSource, 'id' | 'sort'>>
  | Partial<Omit<WordsSource, 'id' | 'sort'>>
  | Partial<Omit<ElementSource, 'id' | 'sort'>>;

/** The way a snippet came. */
export type Way =
  | 'written'
  | 'pasted'
  | 'file'
  | 'selection'
  | 'area'
  | 'image'
  | 'page'
  | 'window'
  | 'shared'
  | 'camera'
  | 'screen'
  | 'read'
  | 'import';

/**
 * What is known of a snippet, collected when it was collected and never
 * asked for: a plain record, of which every part may be missing.
 */
export interface About {
  way?: Way;
  /** Of an import, the program its notes were written in. */
  program?: string;
  /** The device it was collected on, by its name. */
  device?: string;
  /** The writer's name, as the settings have it. Never the email. */
  writer?: string;
  /** Of what was shared on a phone, the app it was shared from, where Android says it. */
  app?: string;
  /**
   * Of a part of the screen cut, the windows that showed in it, the one in
   * front first: of each the program and the title as the system gave them
   * (Windows, macOS and X11; never Wayland).
   */
  windows?: { program?: string; title?: string }[];
  /** Of an image that stood in a figure, or on a page, what was said under it. */
  caption?: string;
  /** Of a photograph, the camera it was taken with, each part where it says. */
  camera?: { make?: string; model?: string };
  /** Of an image, how large it is in its pixels, as it was kept. */
  pixels?: { width: number; height: number };
  /** Of a photograph, which way the camera was held: its Exif orientation, 1 to 8. */
  turned?: number;
  /**
   * Of a text made of the words read in an image, the id of the image
   * snippet it was read from: its words are those under the image's page
   * in a PDF made of the stack, and are not made pages of their own
   * (`book.svelte.ts`).
   */
  readFrom?: string;
  /** Of what came from a page of the web, what the page said of itself, and what more was found of what was taken. */
  page?: AboutPage;
}

/**
 * What a page of the web said of itself in its head, and of what was taken
 * from it what more the plugin found: each where it was said.
 */
export interface AboutPage {
  author?: string;
  /** When it was published, as the page wrote it. */
  published?: string;
  /** The name of the site. */
  site?: string;
  /** Its language, as its tag says it. */
  language?: string;
  doi?: string;
  /** Of a selection, the page's address that leads back to its very words (a text fragment). */
  back?: string;
  /** Of an image, its own address. */
  image?: string;
}

/** A record as it is kept: without what is not said. */
export function plain<T extends object>(record: T): T {
  return Object.fromEntries(
    Object.entries(record).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  ) as T;
}

/** A source from what the document holds; none, where it is no source. */
export function sourceOf(id: string, value: unknown): Source | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const reference = typeof v.reference === 'string' && v.reference ? v.reference : undefined;
  const base = reference ? { id, reference } : { id };
  switch (v.sort) {
    case 'web':
      return { ...base, sort: 'web', url: str(v.url), title: str(v.title), read: str(v.read) };
    case 'reference':
      if (!reference) return null;
      return plain({
        ...base,
        sort: 'reference' as const,
        reference,
        locator: str(v.locator) || undefined,
        label: str(v.label) || undefined,
      });
    case 'file': {
      const place = v.place as { lat?: unknown; lon?: unknown } | undefined;
      return plain({
        ...base,
        sort: 'file' as const,
        name: str(v.name),
        time: str(v.time) || undefined,
        taken: str(v.taken) || undefined,
        place:
          place && Number.isFinite(place.lat) && Number.isFinite(place.lon)
            ? { lat: place.lat as number, lon: place.lon as number }
            : undefined,
        locator: str(v.locator) || undefined,
      });
    }
    case 'words':
      return { ...base, sort: 'words', words: str(v.words) };
    case 'element':
      if (!str(v.project) || !str(v.element)) return null;
      return {
        ...base,
        sort: 'element',
        project: str(v.project),
        projectName: str(v.projectName),
        element: str(v.element),
        name: str(v.name),
        copied: str(v.copied),
      };
    default:
      return null;
  }
}

/** Whether two sources are one: of one sort, and the same in what tells them apart. */
export function sameSource(a: Source, b: NewSource): boolean {
  if (a.sort !== b.sort) return false;
  const trim = (s: string | undefined) => (s ?? '').trim();
  switch (b.sort) {
    case 'web':
      return trim((a as typeof b).url) === trim(b.url);
    case 'reference':
      return (
        (a as typeof b).reference === b.reference &&
        trim((a as typeof b).locator) === trim(b.locator) &&
        trim((a as typeof b).label) === trim(b.label)
      );
    case 'file':
      return (
        (a as typeof b).name === b.name &&
        trim((a as typeof b).time) === trim(b.time) &&
        trim((a as typeof b).locator) === trim(b.locator)
      );
    case 'words':
      return trim((a as typeof b).words) === trim(b.words);
    case 'element':
      return (a as typeof b).project === b.project && (a as typeof b).element === b.element;
  }
}

const WAYS = new Set<Way>([
  'written',
  'pasted',
  'file',
  'selection',
  'area',
  'image',
  'page',
  'window',
  'shared',
  'camera',
  'screen',
  'read',
  'import',
]);

/** Whether a value is a whole number above nought: a count of pixels. */
const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n > 0;

/** What is known of a snippet or an element, as the document holds it: what it says that is known to this version. */
export function aboutOf(value: unknown): About {
  if (!value || typeof value !== 'object') return {};
  const v = value as Record<string, unknown>;
  const about: About = {};
  if (WAYS.has(v.way as Way)) about.way = v.way as Way;
  for (const key of ['program', 'device', 'writer', 'app', 'caption', 'readFrom'] as const) {
    const said = str(v[key]);
    if (said) about[key] = said;
  }
  if (v.camera && typeof v.camera === 'object') {
    const c = v.camera as Record<string, unknown>;
    const camera: NonNullable<About['camera']> = {};
    if (str(c.make)) camera.make = str(c.make);
    if (str(c.model)) camera.model = str(c.model);
    if (camera.make || camera.model) about.camera = camera;
  }
  if (v.pixels && typeof v.pixels === 'object') {
    const { width, height } = v.pixels as Record<string, unknown>;
    if (isCount(width) && isCount(height)) about.pixels = { width, height };
  }
  if (typeof v.turned === 'number' && Number.isInteger(v.turned) && v.turned >= 1 && v.turned <= 8)
    about.turned = v.turned;
  if (Array.isArray(v.windows)) {
    const windows = v.windows.flatMap((w: unknown) => {
      if (!w || typeof w !== 'object') return [];
      const program = str((w as Record<string, unknown>).program);
      const title = str((w as Record<string, unknown>).title);
      return program || title
        ? [{ ...(program ? { program } : {}), ...(title ? { title } : {}) }]
        : [];
    });
    if (windows.length) about.windows = windows;
  }
  const page = aboutPageOf(v.page);
  if (page) about.page = page;
  return about;
}

/** What a page said of itself, as the document holds it: its words, each of those known; none where it says none. */
function aboutPageOf(value: unknown): AboutPage | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Record<string, unknown>;
  const page: AboutPage = {};
  for (const key of PAGE_SAYS) {
    const said = str(v[key]);
    if (said) page[key] = said;
  }
  return Object.keys(page).length ? page : null;
}

/** What a page may say of itself, as `About.page` holds it. */

export const PAGE_SAYS = [
  'author',
  'published',
  'site',
  'language',
  'doi',
  'back',
  'image',
] as const satisfies readonly (keyof AboutPage)[];
/** The sources a snippet of the new shape keeps: a plain list of ids, each once. */
export function sourcesIn(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const id of value) if (typeof id === 'string' && id && !out.includes(id)) out.push(id);
  return out;
}
