import {
  defaultSettings,
  settingsLoad,
  settingsSet,
  type FoundSettings,
  type Settings,
} from '$lib/api/system';
import type { FilesLook } from '$lib/api/arrangement';
import { ALL_COLUMNS, columnsOf } from './file-columns';
import type { SnippetImages } from '$lib/api/notebook';
import type { Numbering } from '$lib/api/numberings';
import type { Person } from '$lib/api/people';
import { recentEmojisOf } from './emojis';
import { t } from '$lib/i18n';
import { notifyError } from '$lib/ui/toast.svelte';
import { beforeClose } from '$lib/ui/closing';

const FILES_VIEW: FilesLook = {
  mode: 'list',
  size: 'medium',
  sort: 'name',
  descending: false,
  below: false,
  columns: [],
};

/** The way the files are shown, as it was kept, read with care: what is not one of the choices is the default. */
export function filesViewOf(kept: unknown): FilesLook {
  const k = (kept && typeof kept === 'object' ? kept : {}) as Partial<
    Record<keyof FilesLook, unknown>
  >;
  const one = <T extends string>(value: unknown, choices: readonly T[], otherwise: T): T =>
    choices.includes(value as T) ? (value as T) : otherwise;
  return {
    mode: one(k.mode, ['list', 'grid'], FILES_VIEW.mode),
    size: one(k.size, ['small', 'medium', 'large'], FILES_VIEW.size),
    sort: one(k.sort, ALL_COLUMNS, FILES_VIEW.sort),
    descending: typeof k.descending === 'boolean' ? k.descending : FILES_VIEW.descending,
    below: typeof k.below === 'boolean' ? k.below : FILES_VIEW.below,
    columns: columnsOf(k.columns),
  };
}

/** What the projects of the list are sorted by: their names, or when each was last changed. */
export interface ProjectsSortSettings {
  by: 'name' | 'changed';
  /** Whether the other way: by name from Z to A, or the last changed first. */
  descending: boolean;
}

/** How the projects were sorted, read with care: by name from A to Z where nothing is kept. */
export function projectsSortOf(kept: unknown): ProjectsSortSettings {
  const k = (kept && typeof kept === 'object' ? kept : {}) as Partial<
    Record<keyof ProjectsSortSettings, unknown>
  >;
  const by = k.by === 'changed' ? 'changed' : 'name';
  return {
    by,
    descending: typeof k.descending === 'boolean' ? k.descending : by === 'changed',
  };
}

/** The quality a JPEG is made at where the writer has chosen JPEG and set none. */
export const JPEG_QUALITY = 90;

/**
 * What the images Glaukopis cuts out are kept as, as it was kept, read with
 * care: PNG unless JPEG was chosen, and a quality from 1 to 100, 90 where
 * none is kept. The quality is kept while PNG is chosen, so that choosing
 * JPEG again has it as it was.
 */
export function snippetImagesOf(kept: unknown): SnippetImages {
  const k = (kept && typeof kept === 'object' ? kept : {}) as Partial<
    Record<keyof SnippetImages, unknown>
  >;
  const quality =
    typeof k.quality === 'number' && Number.isFinite(k.quality)
      ? Math.min(100, Math.max(1, Math.round(k.quality)))
      : JPEG_QUALITY;
  return { format: k.format === 'jpeg' ? 'jpeg' : 'png', quality };
}

/** How the diagram numbers its boxes: as the document prints the headings, every element from the element in view, or not at all. */
export type DiagramNumbers = 'printed' | 'tree' | 'hidden';

/** What the writer chose of files for Word and Writer, under a name (`print/choices.ts`, which reads what was chosen). */
export interface ChoiceSet {
  name: string;
  choices: unknown;
}

/** The sets as they were kept: those that have a name. */
export function exportSetsOf(kept: unknown): ChoiceSet[] {
  const all: Partial<ChoiceSet>[] = Array.isArray(kept) ? kept.filter((one) => !!one) : [];
  return all.flatMap(({ name, choices }) =>
    typeof name === 'string' && name.trim() ? [{ name, choices }] : [],
  );
}

/** What is kept in the settings beyond what `api/system.ts` declares. */
export interface MoreSettings {
  /** What the writer chose of files for Word and Writer, by names of their own: one for each who receives files. */
  exportSets: ChoiceSet[];
  /**
   * Whether the number a heading will print stands before its name in the
   * text view. Shown, unless turned off; the outline
   * has it always.
   */
  headingNumbersText: boolean;
  /**
   * The numbers before the names in the diagram:
   * as the document prints them, of every element from the element in
   * view, or hidden. As printed, unless chosen otherwise.
   */
  headingNumbersDiagram: DiagramNumbers;
  /** How the files of the library are shown. */
  filesView: FilesLook;
  /**
   * Whether a thin line is shown round every box on the pages, also round
   * one with nothing in it (`pages/borders/Borders.svelte`): on the screen alone,
   * on this computer. Off, unless turned on.
   */
  pagesBorders: boolean;
  /**
   * Whether a line is shown from each of the boxes that a text goes through to the
   * next, while one of them is chosen on the pages (`pages/through/Through.svelte`):
   * on the screen alone, on this computer. Off, unless turned on.
   */
  pagesBetween: boolean;
  /**
   * Whether Glaukopis asks at its start, on Windows and macOS, whether a
   * newer version is out. On, unless turned off.
   */
  newVersions: boolean;
  /** The newer version last told of, so that each is told of once. */
  versionTold: string;
  /** The last pass that brought every project on this computer into shape (`home/shaping.ts`); 0 for none. */
  projectsShaped: number;
  /** The conversion of Snippets into the Inbox this computer has made (`notebook/converting.ts`): nought for none. */
  snippetsConverted: number;
  /**
   * Whether the favourites are unfolded in the list when the program
   * starts, as a folder says of itself (*Unfolded at start*): folded, where
   * nothing else was said. While the program runs they stay as they were put.
   */
  favouritesUnfolded: boolean;
  /**
   * The folder that receives what comes from outside, by its id: the Inbox
   * or a folder in it (`projects/changes/inbox.ts`). Empty for the Inbox itself.
   */
  inboxReceives: string;
  /** What the name of a thing taken in without a name begins with, before the time it came; nothing for none. */
  inboxPrefix: string;
  /** The documents that the cuts of the areas marked last went to, on this computer (`notebook/cuts.ts`). */
  cutsInto: CutsInto[];
  /** Whether the surfaces are shown under their row in the list at the left when the application starts. */
  surfacesUnfolded: boolean;
  /** How the projects of the list at the left are sorted. */
  projectsSort: ProjectsSortSettings;
  /** The emojis chosen last, the newest first: the picker offers them first (`chat/EmojiPicker.svelte`). */
  recentEmojis: string[];
  /**
   * Whether one's mark of how far one has read in the chat of a shared
   * project is written into the project, so that the others see it.
   * On, unless turned off; off, an earlier mark is taken
   * out of a project when its chat is next shown.
   */
  chatReadShown: boolean;
  /**
   * What the Enter key makes in a text: a paragraph break, unless the
   * writer chose a line break, and then one more Enter where a line break
   * stands makes the paragraph break of the two (`editor/base/keys.ts`).
   * Shift+Enter makes the other.
   */
  enterBreaks: 'paragraph' | 'line';
  /** Whether the printer of this computer prints on both sides of a sheet, or on the front alone, as was said last of a booklet. */
  printerSides: 'both' | 'fronts';
  /**
   * Whether spelling holds a word to the case the dictionary has it in: on,
   * unless turned off, and then a word is right where the dictionary has it
   * in small letters, with a first capital or in capitals, as a poem written
   * in small letters only needs.
   */
  spellingCaseSensitive: boolean;
  /**
   * What the images Glaukopis cuts out, a part of a page or of a picture,
   * are kept as: PNG, unless JPEG is chosen, with its quality. What came as
   * a file is kept as it came.
   */
  snippetImages: SnippetImages;
  /**
   * What is done on a phone with its photographs before they go into the
   * store: kept as they are, unless made smaller, as JPEGs of this longest side
   * and quality. A setting of the phone, which stays there.
   */
  phonePhotographs: PhonePhotographs;
  /**
   * The program chosen for each type of file, by the ending of its name, in
   * which the files of the store of that type are opened. On
   * this computer: the programs are its own.
   */
  openWith: Record<string, { program: string; name: string }>;
  /**
   * How wide the side of the files is while a file is viewed in it,
   * kept apart from the width of the details; none until it is dragged.
   */
  libraryViewerWidth: number;
  /** The numberings that the writer saved, to be added in any document (`numberings/sets.ts`). */
  savedNumberings: NumberingSet[];
}

/** The numberings of an element, saved under a name. */
export interface NumberingSet {
  id: string;
  name: string;
  /** With the ids that they had, by which one names another of them. */
  numberings: Numbering[];
}

/** The saved numberings, as they were kept: what is not one is left out. What each numbering says is read where a set is added. */
export function savedNumberingsOf(kept: unknown): NumberingSet[] {
  return (Array.isArray(kept) ? kept : []).flatMap(
    (one: Partial<Record<keyof NumberingSet, unknown>> | null) =>
      typeof one?.id === 'string' &&
      one.id &&
      typeof one.name === 'string' &&
      Array.isArray(one.numberings)
        ? [{ id: one.id, name: one.name, numberings: one.numberings as Numbering[] }]
        : [],
  );
}

/** The programs chosen for the types of files, as they were kept: what is not one is left out. */
export function openWithOf(kept: unknown): Record<string, { program: string; name: string }> {
  const out: Record<string, { program: string; name: string }> = {};
  if (!kept || typeof kept !== 'object') return out;
  for (const [type, chosen] of Object.entries(kept as Record<string, unknown>)) {
    const c = (chosen && typeof chosen === 'object' ? chosen : {}) as {
      program?: unknown;
      name?: unknown;
    };
    if (type && typeof c.program === 'string' && c.program && typeof c.name === 'string')
      out[type] = { program: c.program, name: c.name || c.program };
  }
  return out;
}

/** The document that the cuts of one marked area went to, and the name it was given when the first was made. */
export interface CutsInto {
  series: string;
  document: string;
  name: string;
}

/** The documents of the cuts, as they were kept: what is not one is left out. */
export function cutsIntoOf(kept: unknown): CutsInto[] {
  if (!Array.isArray(kept)) return [];
  return kept.flatMap((one: Partial<Record<keyof CutsInto, unknown>> | null) =>
    typeof one?.series === 'string' && typeof one.document === 'string'
      ? [
          {
            series: one.series,
            document: one.document,
            name: typeof one.name === 'string' ? one.name : '',
          },
        ]
      : [],
  );
}

/** What a phone does with its photographs: as they are, or smaller (`phone/smaller.ts`). */
export interface PhonePhotographs {
  smaller: boolean;
  /** The longest side of a photograph made smaller, in pixels. */
  longest: number;
  /** The quality of its JPEG, 1 to 100. */
  quality: number;
}

/** Kept as they are; where made smaller, 3000 pixels at 85. */
export const PHONE_PHOTOGRAPHS: PhonePhotographs = { smaller: false, longest: 3000, quality: 85 };

/** The photographs' setting as it was kept, each part where it can be used, else as where nothing is set. */
export function phonePhotographsOf(kept: unknown): PhonePhotographs {
  const k = (kept && typeof kept === 'object' ? kept : {}) as Partial<PhonePhotographs>;
  const whole = (n: unknown, least: number, most: number, none: number) =>
    typeof n === 'number' && Number.isFinite(n)
      ? Math.min(most, Math.max(least, Math.round(n)))
      : none;
  return {
    smaller: k.smaller === true,
    longest: whole(k.longest, 640, 12000, PHONE_PHOTOGRAPHS.longest),
    quality: whole(k.quality, 1, 100, PHONE_PHOTOGRAPHS.quality),
  };
}

export type AllSettings = Settings & MoreSettings;

/**
 * A setting of the numbers of the headings in one view, where it is kept;
 * else the one setting of both views that came before it, where that is
 * kept; else shown.
 */
function shownOr(own: unknown, kept: object): boolean {
  if (typeof own === 'boolean') return own;
  const before = (kept as { headingNumbers?: unknown }).headingNumbers;
  return typeof before === 'boolean' ? before : true;
}

/**
 * The numbers of the diagram as they were kept: one of the three words;
 * else the on-or-off of 0081, or the one setting before it, read as printed
 * or hidden.
 */
function diagramNumbersOf(own: unknown, kept: object): DiagramNumbers {
  if (own === 'printed' || own === 'tree' || own === 'hidden') return own;
  return shownOr(own, kept) ? 'printed' : 'hidden';
}

const more = (kept: Partial<AllSettings> = {}): MoreSettings => ({
  headingNumbersText: shownOr(kept.headingNumbersText, kept),
  headingNumbersDiagram: diagramNumbersOf(kept.headingNumbersDiagram, kept),
  filesView: filesViewOf(kept.filesView),
  pagesBorders: kept.pagesBorders === true,
  pagesBetween: kept.pagesBetween === true,
  newVersions: typeof kept.newVersions === 'boolean' ? kept.newVersions : true,
  versionTold: typeof kept.versionTold === 'string' ? kept.versionTold : '',
  projectsShaped: typeof kept.projectsShaped === 'number' ? kept.projectsShaped : 0,
  snippetsConverted: typeof kept.snippetsConverted === 'number' ? kept.snippetsConverted : 0,
  favouritesUnfolded: kept.favouritesUnfolded === true,
  inboxReceives: typeof kept.inboxReceives === 'string' ? kept.inboxReceives : '',
  inboxPrefix: typeof kept.inboxPrefix === 'string' ? kept.inboxPrefix : '',
  cutsInto: cutsIntoOf(kept.cutsInto),
  surfacesUnfolded: kept.surfacesUnfolded === true,
  projectsSort: projectsSortOf(kept.projectsSort),
  exportSets: exportSetsOf(kept.exportSets),
  recentEmojis: recentEmojisOf(kept.recentEmojis),
  chatReadShown: typeof kept.chatReadShown === 'boolean' ? kept.chatReadShown : true,
  enterBreaks: kept.enterBreaks === 'line' ? 'line' : 'paragraph',
  printerSides: kept.printerSides === 'fronts' ? 'fronts' : 'both',
  spellingCaseSensitive: kept.spellingCaseSensitive !== false,
  snippetImages: snippetImagesOf(kept.snippetImages),
  phonePhotographs: phonePhotographsOf(kept.phonePhotographs),
  openWith: openWithOf(kept.openWith),
  libraryViewerWidth:
    typeof kept.libraryViewerWidth === 'number' && Number.isFinite(kept.libraryViewerWidth)
      ? kept.libraryViewerWidth
      : 0,
  savedNumberings: savedNumberingsOf(kept.savedNumberings),
});

/**
 * The writer as an author of a document, from their details in the
 * settings: the name, the organisation, the email and the ORCID, as the
 * settings of a document take an author. Nothing where no name is given.
 */
export function authorOf(value: Settings): Person | null {
  const name = [value.firstName, value.lastName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(' ');
  if (!name) return null;
  const author: Person = { name };
  const organisation = value.organization?.trim();
  const email = value.contactEmail?.trim();
  const orcid = value.orcid?.trim();
  if (organisation) author.affiliation = organisation;
  if (email) author.email = email;
  if (orcid) author.orcid = orcid;
  return author;
}

class SettingsState {
  value = $state<AllSettings>({
    ...defaultSettings,
    ...more(),
    found: { ...defaultSettings.found },
  });
  loaded = $state(false);
  #systemDark = $state(false);
  #saveTimer: ReturnType<typeof setTimeout> | undefined;
  /**
   * The writes asked for, one after another: two at once on the thread
   * pool of the core could land out of order, and the older settings be
   * those left in the file.
   */
  #saving: Promise<void> = Promise.resolve();
  /** Whether something was changed that is not yet written, or could not be. */
  #unsaved = false;
  /**
   * The keys changed and not yet written: only they are written, merged
   * into the file by the core, so that what another window changed is not
   * written over.
   */
  #changed = new Set<keyof AllSettings>();
  /** The keys being written now: kept over what is read again, as those not yet written are. */
  #writing = new Set<keyof AllSettings>();

  constructor() {
    // A setting changed a moment before the window closes is written before it goes.
    beforeClose(() => this.flush(), 'first');
  }

  /** The theme in effect, with "system" resolved. */
  get theme(): 'light' | 'dark' | 'mellow' | 'own' {
    const t = this.value.theme;
    return t === 'system' ? (this.#systemDark ? 'dark' : 'light') : t;
  }

  async load() {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    this.#systemDark = media.matches;
    media.addEventListener('change', (e) => (this.#systemDark = e.matches));
    let kept: Partial<AllSettings>;
    try {
      const loaded = await settingsLoad();
      kept = loaded.settings;
      // A damaged file was set aside, and the defaults are used: said, never in silence.
      if (loaded.setAside)
        notifyError(
          t(loaded.setAside.personKept ? 'settings-set-aside' : 'settings-set-aside-person', {
            path: loaded.setAside.path,
          }),
          loaded.setAside.reason,
        );
    } catch (error) {
      notifyError(t('settings-error-read'), error);
      this.loaded = true;
      return;
    }
    try {
      // What was kept by a version that knew less of it has the rest as it is given.
      this.value = {
        ...defaultSettings,
        ...kept,
        ...more(kept),
        found: { ...defaultSettings.found, ...(kept.found ?? {}) },
      };
      // Who this installation is in the history of projects: made once, and kept.
      if (!this.value.person) {
        this.value.person = crypto.randomUUID();
        this.#changed.add('person');
        await this.saveNow();
      }
    } catch (error) {
      // The first writing, of the person made: a failed save, not a failed read.
      notifyError(t('settings-error-save'), error);
    }
    this.loaded = true;
  }

  /** Writes at once what would otherwise be written in a moment. */
  saveNow(): Promise<void> {
    clearTimeout(this.#saveTimer);
    return this.#write();
  }

  /** Writes what is not yet written, if anything; waits for the writes begun. */
  flush(): Promise<void> {
    return this.#unsaved ? this.saveNow() : this.#saving;
  }

  /**
   * Reads the settings again, as another window wrote them: what this
   * window changed and has not yet written is kept over what is read.
   */
  async reload() {
    let kept: Partial<AllSettings>;
    try {
      kept = (await settingsLoad()).settings;
    } catch (error) {
      console.warn('The settings could not be read again', error);
      return;
    }
    const mine = Object.fromEntries(
      [...this.#changed, ...this.#writing].map((key) => [key, $state.snapshot(this.value[key])]),
    ) as Partial<AllSettings>;
    const merged = { ...kept, ...mine };
    this.value = {
      ...defaultSettings,
      ...merged,
      ...more(merged),
      found: { ...defaultSettings.found, ...(merged.found ?? {}) },
    };
  }

  /** Writes what was changed, after the writes asked for before. */
  #write(): Promise<void> {
    const keys = [...this.#changed];
    this.#changed.clear();
    this.#unsaved = false;
    if (!keys.length) return this.#saving;
    // A key whose value is gone is written as null, which takes it out.
    const changed = Object.fromEntries(
      keys.map((key) => [key, $state.snapshot(this.value[key]) ?? null]),
    ) as Partial<AllSettings>;
    for (const key of keys) this.#writing.add(key);
    const done = this.#saving
      .then(() => settingsSet(changed))
      .finally(() => {
        for (const key of keys) this.#writing.delete(key);
      });
    this.#saving = done.catch(() => {
      // What could not be written is written with the next.
      for (const key of keys) this.#changed.add(key);
      this.#unsaved = true;
    });
    return done;
  }

  /** What is done with citations that are found, changed in part. */
  setFound(change: Partial<FoundSettings>) {
    this.set('found', { ...$state.snapshot(this.value.found), ...change });
  }

  set<K extends keyof Settings>(key: K, value: Settings[K]): void;
  set<K extends keyof MoreSettings>(key: K, value: MoreSettings[K]): void;
  set(key: keyof AllSettings, value: AllSettings[keyof AllSettings]) {
    Object.assign(this.value, { [key]: value });
    this.#changed.add(key);
    this.#unsaved = true;
    clearTimeout(this.#saveTimer);
    this.#saveTimer = setTimeout(() => {
      this.#write().catch((error) => notifyError(t('settings-error-save'), error));
    }, 300);
  }
}

export const settings = new SettingsState();
