/**
 * What the program knows of an element, as Org has it:
 * the drawer of its properties, one line each; the kinds of the
 * project in two drawers of their own, a line a kind; the document type an
 * element holds as a block of JSON; the comments in a drawer, one thread
 * an item with its answers under it. Also the settings lines of blocks,
 * `#+ATTR_GLAUKOPIS: :key value …`, and the `key=value` lists the kinds and
 * the identifiers are written in.
 *
 * A value is written bare where it can be read back so, and as a string of
 * JSON where it holds spaces or signs: `alt="A drawing of a hull"`. `WHEN`,
 * `TIMELINE`, `LOOK`, `COMPOSITION` and `PRINT` are written as one line of JSON for
 * now: the words the program writes for a placement in time are not yet a
 * form that reads back.
 *
 * `LINKS` holds the associations that go from the element, each an Org link
 * to the element it goes to, with its words as the link's description:
 * `[[id:…][son of Peleus]]`. A backslash comes before `\`, `[` and `]` in
 * the words, and a line break in them is written `\n`. Where the
 * association has an arrow or a colour, they follow the link in braces:
 * `[[id:…][words]]{to teal}`, the arrow `to`, `from` or `both`, the colour
 * by its name, either or both. A reader that does not know
 * the braces passes them over.
 */

import { aboutOf, sourceOf, type About, type Source } from '$lib/project/model/sources';
import { cleanPagesSaid, type PagesSaid } from '$lib/project/model/changing/designs';
import { cleanHeldType, type HeldType } from '$lib/project/model/changing/held-types';
import type { HeldStyle } from '$lib/project/model/changing/styles';
import type { KindFamily } from '$lib/api/documents';
import { KIND_COLOURS } from '$lib/project/model/kinds';
import {
  LINK_ARROWS,
  ROLES,
  type DocumentSettings,
  type KindRecord,
  type LinkArrow,
  type PassageKindRecord,
  type Position,
  type PrintAsked,
  type Status,
  type TimelineSettings,
} from '$lib/project/model/types';
import type { Contributor, Person, Role } from '$lib/api/people';
import type { CompositionChanges } from '$lib/project/model/composition';
import type { When } from '$lib/project/model/solve';
import { escapeCodeLine, slug, unescapeCodeLine } from './escape';
import { ORDINARY } from './kinds';
import type { OrgElement, OrgLink, OrgNote, OrgThread } from './types';

// ---- values ----

/** A value a settings line or a list of `key=value` holds: written bare, as a string of JSON, or as JSON itself. */
export type Value = string | number | boolean | { json: unknown };

const bare = (s: string) => /^[^\s"'[\]{}:=\\][^\s"=\\]*$/.test(s);

function valueText(v: Value): string {
  if (typeof v === 'boolean') return v ? 't' : 'nil';
  if (typeof v === 'number') return String(v);
  if (typeof v === 'object') return JSON.stringify(v.json);
  return bare(v) ? v : JSON.stringify(v);
}

/** A run of JSON from `at`: a string, an array or an object; its end, or -1. */
function jsonEnd(s: string, at: number): number {
  let depth = 0;
  let quoted = false;
  for (let j = at; j < s.length; j++) {
    const c = s[j];
    if (quoted) {
      if (c === '\\') j++;
      else if (c === '"') {
        quoted = false;
        if (!depth) return j + 1;
      }
    } else if (c === '"') quoted = true;
    else if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') {
      depth--;
      if (!depth) return j + 1;
    }
  }
  return -1;
}

/** The tokens of a line: runs without spaces, or runs of JSON, each read as what it says. */
function tokens(s: string): { text: string; value: unknown; json: boolean }[] {
  const out: { text: string; value: unknown; json: boolean }[] = [];
  let i = 0;
  while (i < s.length) {
    while (i < s.length && /\s/.test(s[i])) i++;
    if (i >= s.length) break;
    // A key with its value glued on: key="…" or key=[…].
    const keyed = /^[^\s="[{]+=/.exec(s.slice(i))?.[0] ?? '';
    const at = i + keyed.length;
    if ('"[{'.includes(s[at] ?? ' ')) {
      const end = jsonEnd(s, at);
      if (end > 0) {
        const raw = s.slice(at, end);
        let value: unknown = raw;
        let json = true;
        try {
          value = JSON.parse(raw);
        } catch {
          json = false;
        }
        out.push({ text: keyed + raw, value: keyed ? [keyed.slice(0, -1), value] : value, json });
        i = end;
        continue;
      }
    }
    const word = /^\S+/.exec(s.slice(i))![0];
    out.push({
      text: word,
      value: keyed ? [keyed.slice(0, -1), word.slice(keyed.length)] : word,
      json: false,
    });
    i += word.length;
  }
  return out;
}

/** A settings line's words: `:numbering counted :every 5 :alt "A hull"`. Keys whose value is nothing are left out. */
export function writePlist(said: [string, Value | null | undefined][]): string {
  return said
    .filter((p): p is [string, Value] => p[1] !== null && p[1] !== undefined && p[1] !== '')
    .map(([k, v]) => `:${k} ${valueText(v)}`)
    .join(' ');
}

/** A settings line read: each key with what follows it until the next key; `t` for a key with nothing after it. */
export function readPlist(s: string): Map<string, unknown> {
  const out = new Map<string, unknown>();
  let key: string | null = null;
  let words: unknown[] = [];
  const close = () => {
    if (key === null) return;
    out.set(key, !words.length ? 't' : words.length === 1 ? words[0] : words.map(String).join(' '));
  };
  for (const t of tokens(s)) {
    if (!t.json && /^:[^\s]+$/.test(t.text)) {
      close();
      key = t.text.slice(1).toLowerCase();
      words = [];
    } else words.push(Array.isArray(t.value) && !t.json ? t.text : t.value);
  }
  close();
  return out;
}

/** A list of `key=value`, with flags bare: `words based-on=title italic=yes`. */
export function writeKv(said: [string, Value | null | undefined][]): string {
  return said
    .filter((p): p is [string, Value] => p[1] !== null && p[1] !== undefined && p[1] !== '')
    .map(([k, v]) => (v === true ? k : `${k}=${valueText(v)}`))
    .join(' ');
}

/** A list of `key=value` read; a flag is `true`. */
export function readKv(s: string): Map<string, unknown> {
  const out = new Map<string, unknown>();
  for (const t of tokens(s)) {
    if (Array.isArray(t.value)) out.set(String(t.value[0]), t.value[1]);
    else if (typeof t.value === 'string') out.set(t.value, true);
  }
  return out;
}

const truthy = (v: unknown) => v === true || v === 't' || v === 'yes' || v === 'true';

/** A string from what was read, or nothing. */
export const str = (v: unknown): string | undefined =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : undefined;

/** A number from what was read, or nothing. */
export function num(v: unknown): number | undefined {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

/** A yes or a no from what was read, or nothing. */
export function bool(v: unknown): boolean | undefined {
  if (v === undefined) return undefined;
  if (truthy(v)) return true;
  if (v === false || v === 'nil' || v === 'no' || v === 'false') return false;
  return undefined;
}

/** JSON written in a value, read; nothing where it is not. */
export function jsonOf(v: unknown): unknown {
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch {
    return undefined;
  }
}

// ---- the properties of an element ----

/** A property's value on its line: as it is, or as a string of JSON where it would not read back so. */
function propertyText(v: string): string {
  return /^\s|\s$|\n|^"/.test(v) || v === '' ? JSON.stringify(v) : v;
}

function propertyValue(v: string): string {
  const t = v.trim();
  if (t.startsWith('"')) {
    try {
      const got = JSON.parse(t);
      if (typeof got === 'string') return got;
    } catch {
      // Words that begin with a quote, as they are.
    }
  }
  return t;
}

/** A list of words, as `a; b; c`, or as JSON where one of them would not read back so. */
function listText(items: string[]): string {
  const plain = items.every((i) => i && i === i.trim() && !i.includes(';') && !i.startsWith('['));
  return plain ? items.join('; ') : JSON.stringify(items);
}

function readList(v: string): string[] {
  if (v.startsWith('[')) {
    const got = jsonOf(v);
    if (Array.isArray(got)) return got.map(String);
  }
  return v
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

/** The property each role's persons are written in, in the order they are read back. */
const ROLE_PROPERTIES: Record<Role, string> = {
  author: 'AUTHORS',
  editor: 'EDITORS',
  translator: 'TRANSLATORS',
  illustrator: 'ILLUSTRATORS',
  other: 'CONTRIBUTORS',
};

/** The persons of a role, as a property says them; nothing where there are none. */
function roleText(contributors: Contributor[] | undefined, role: Role): string | undefined {
  const people = (contributors ?? [])
    .filter((c) => c.role === role)
    .map(({ role: _, ...person }) => person);
  if (!people.length) return undefined;
  // What each did is in the writer's own words, which nothing of the plain form is kept for.
  return role === 'other' ? JSON.stringify(people) : authorsText(people);
}

/** The persons of a role, as a property says them: names, an affiliation after a `/`, an address in `<…>`, an ORCID after `orcid=`; JSON where that would not read back. */
function authorsText(people: Person[]): string {
  const plain = people.every(
    (p) =>
      [p.name, p.affiliation ?? 'x', p.email ?? 'x', p.orcid ?? 'x'].every(
        (s) => s && s === s.trim() && !/[;<>[\]]|\s\/\s|orcid=/.test(s),
      ) && !p.name.startsWith('['),
  );
  if (!plain) return JSON.stringify(people);
  return people
    .map((p) =>
      [
        p.name,
        ...(p.affiliation ? [`/ ${p.affiliation}`] : []),
        ...(p.email ? [`<${p.email}>`] : []),
        ...(p.orcid ? [`orcid=${p.orcid}`] : []),
      ].join(' '),
    )
    .join('; ');
}

function readAuthors(v: string): Omit<Contributor, 'role'>[] {
  if (v.startsWith('[')) {
    const got = jsonOf(v);
    if (Array.isArray(got))
      return got
        .filter((p) => p && typeof p.name === 'string')
        .map((p) => ({
          name: p.name,
          ...(typeof p.called === 'string' ? { called: p.called } : {}),
          ...(typeof p.affiliation === 'string' ? { affiliation: p.affiliation } : {}),
          ...(typeof p.email === 'string' ? { email: p.email } : {}),
          ...(typeof p.orcid === 'string' ? { orcid: p.orcid } : {}),
        }));
  }
  return v
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      let rest = s;
      const person: Person = { name: '' };
      const orcid = /\s*orcid=(\S+)\s*$/.exec(rest);
      if (orcid) {
        person.orcid = orcid[1];
        rest = rest.slice(0, orcid.index);
      }
      const email = /\s*<([^>]*)>\s*$/.exec(rest);
      if (email) {
        person.email = email[1];
        rest = rest.slice(0, email.index);
      }
      const cut = rest.indexOf(' / ');
      if (cut >= 0) {
        person.affiliation = rest.slice(cut + 3).trim();
        rest = rest.slice(0, cut);
      }
      person.name = rest.trim();
      const ordered: Person = { name: person.name };
      if (person.affiliation) ordered.affiliation = person.affiliation;
      if (person.email) ordered.email = person.email;
      if (person.orcid) ordered.orcid = person.orcid;
      return ordered;
    });
}

/** The arrow and the colour of an association, from the words in braces after its link; what is not known is passed over. */
function linkLook(said: string): { arrow?: LinkArrow; colour?: string } {
  const out: { arrow?: LinkArrow; colour?: string } = {};
  for (const word of said.split(/\s+/)) {
    if (LINK_ARROWS.includes(word as LinkArrow)) out.arrow = word as LinkArrow;
    else if (KIND_COLOURS.some((c) => c.name === word)) out.colour = word;
  }
  return out;
}

/** What writing an element's drawer needs of the project. */
export interface DrawerWriting {
  /** The name an element's kind is written by: its name where that is one kind's alone, else its id. */
  kindName: (id: string) => string;
  /** The associations that go from the element. */
  links: OrgLink[];
  /** The word that a numbering is called by (`numberings.ts`). */
  numberingWord: (id: string) => string;
}

/** The lines of an element's drawer of properties. */
export function writeProperties(e: OrgElement, w: DrawerWriting): string[] {
  const d = e.document;
  const said: [string, string | undefined][] = [
    ['ID', e.id],
    ['KIND', e.kind ? w.kindName(e.kind) : undefined],
    ['STATUS', e.status ?? undefined],
    ['WHEN', e.when ? JSON.stringify(e.when) : undefined],
    [
      'PRINTED',
      e.printed === null || e.printed === undefined ? undefined : e.printed ? 't' : 'nil',
    ],
    ['AS', e.as ?? undefined],
    ['ONLY_IN_BOXES', e.onlyInBoxes ? 't' : undefined],
    ['OF_TYPE', e.ofType ? 't' : undefined],
    ['GIVEN', e.given ? propertyText(e.given) : undefined],
    ['NEW_TEXTS_IN', e.newTextsIn ?? undefined],
    ['ORIGIN', e.origin ?? undefined],
    ['NUMBERINGS_OFF', e.numberingsOff?.map(w.numberingWord).join(' ') || undefined],
    ['POS', e.pos ? `${Math.round(e.pos.x)},${Math.round(e.pos.y)}` : undefined],
    ['COLLAPSED', e.collapsed ? 't' : undefined],
    [
      'LINKS',
      w.links.length
        ? w.links
            .map((l) => {
              const to = l.to.replace(/[\\[\]]/g, (c) => `\\${c}`);
              const label = l.label.replace(/[\\[\]]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');
              const look = [l.arrow, l.colour].filter(Boolean).join(' ');
              return (
                (label ? `[[id:${to}][${label}]]` : `[[id:${to}]]`) + (look ? `{${look}}` : '')
              );
            })
            .join(' ')
        : undefined,
    ],
    ['TITLE', d.title !== undefined ? propertyText(d.title) : undefined],
    ['SUBTITLE', d.subtitle !== undefined ? propertyText(d.subtitle) : undefined],
    ...ROLES.map((role): [string, string | undefined] => [
      ROLE_PROPERTIES[role],
      roleText(d.contributors, role),
    ]),
    ['DATE', d.date !== undefined ? propertyText(d.date) : undefined],
    ['KEYWORDS', d.keywords?.length ? listText(d.keywords) : undefined],
    ['TEMPLATE', d.template !== undefined ? propertyText(d.template) : undefined],
    ['STYLE', d.style !== undefined ? propertyText(d.style) : undefined],
    ['LANGUAGE', d.language !== undefined ? propertyText(d.language) : undefined],
    [
      'IDENTIFIERS',
      d.identifiers && Object.keys(d.identifiers).length
        ? writeKv(Object.entries(d.identifiers))
        : undefined,
    ],
    ['ANONYMOUS', d.anonymous === undefined ? undefined : d.anonymous ? 't' : 'nil'],
    ['PRINT', d.print && Object.keys(d.print).length ? JSON.stringify(d.print) : undefined],
    [
      'COMPOSITION',
      d.composition && Object.keys(d.composition).length
        ? JSON.stringify(d.composition)
        : undefined,
    ],
    ['TIMELINE', e.timeline ? JSON.stringify(e.timeline) : undefined],
    ['SOURCES', e.sources?.length ? JSON.stringify(e.sources) : undefined],
    ['ABOUT', e.about && Object.keys(e.about).length ? JSON.stringify(e.about) : undefined],
  ];
  const lines = said.filter((p): p is [string, string] => p[1] !== undefined);
  const width = Math.max(...lines.map(([k]) => k.length)) + 3;
  return [
    ':PROPERTIES:',
    ...lines.map(([k, v]) => `${`:${k}:`.padEnd(width)}${v}`.trimEnd()),
    ':END:',
  ];
}

/** What an element's drawer said, read; and the lines of it that were not known, kept so that nothing is lost. */
export interface ReadProperties {
  id: string | null;
  kind: string | null;
  status: Status | null;
  when: When | null;
  printed: boolean | null;
  as: string | null;
  onlyInBoxes: boolean;
  ofType: boolean;
  given: string | null;
  newTextsIn: string | null;
  origin: string | null;
  /** The numberings that are turned off for it, by the words that the file calls them by. */
  numberingsOff: string[];
  pos: Position | null;
  collapsed: boolean;
  links: Omit<OrgLink, 'from'>[];
  document: DocumentSettings;
  timeline: TimelineSettings | null;
  sources: Source[];
  about: About;
  unknown: string[];
}

/** Reads the lines between `:PROPERTIES:` and `:END:`. */
export function readProperties(lines: string[]): ReadProperties {
  const out: ReadProperties = {
    id: null,
    kind: null,
    status: null,
    when: null,
    printed: null,
    as: null,
    onlyInBoxes: false,
    ofType: false,
    given: null,
    newTextsIn: null,
    origin: null,
    numberingsOff: [],
    pos: null,
    collapsed: false,
    links: [],
    document: {},
    timeline: null,
    sources: [],
    about: {},
    unknown: [],
  };
  const d = out.document;
  /** The persons of each role, which are one list after, in the order of the roles. */
  const persons: Partial<Record<Role, Omit<Contributor, 'role'>[]>> = {};
  for (const line of lines) {
    const m = /^\s*:([^:\s]+):(?:\s+(.*))?$/.exec(line);
    if (!m) {
      if (line.trim()) out.unknown.push(line.trim());
      continue;
    }
    const key = m[1].toUpperCase();
    const raw = (m[2] ?? '').trim();
    const v = propertyValue(raw);
    switch (key) {
      case 'ID':
        out.id = v || null;
        break;
      case 'KIND':
        out.kind = v || null;
        break;
      case 'STATUS':
        out.status = v === 'idea' || v === 'draft' || v === 'done' ? v : null;
        if (!out.status && v) out.unknown.push(line.trim());
        break;
      case 'WHEN': {
        const when = jsonOf(raw) as When | undefined;
        if (when && typeof when === 'object' && when.start && typeof when.start === 'object')
          out.when = when;
        else if (raw) out.unknown.push(line.trim());
        break;
      }
      case 'PRINTED':
        out.printed = bool(v) ?? null;
        break;
      case 'AS':
        out.as = v || null;
        break;
      case 'ONLY_IN_BOXES':
        out.onlyInBoxes = bool(v) === true;
        break;
      case 'OF_TYPE':
        out.ofType = bool(v) === true;
        break;
      case 'GIVEN':
        out.given = v || null;
        break;
      case 'NEW_TEXTS_IN':
        out.newTextsIn = v || null;
        break;
      case 'INCLUDE':
        // What it was a clone of, as files of before say it. It is an element with a name, as any other.
        break;
      case 'ORIGIN':
        out.origin = v || null;
        break;
      case 'NUMBERINGS_OFF':
        out.numberingsOff = v.split(/\s+/).filter(Boolean);
        break;
      case 'POS': {
        const p = /^(-?[\d.]+)\s*,\s*(-?[\d.]+)$/.exec(v);
        if (p) out.pos = { x: Number(p[1]), y: Number(p[2]) };
        break;
      }
      case 'COLLAPSED':
        out.collapsed = bool(v) === true;
        break;
      case 'LINKS':
        for (const l of raw.matchAll(
          /\[\[id:((?:\\.|[^\]\\])*)\](?:\[((?:\\.|[^\]\\])*)\])?\](?:\{([^{}]*)\})?/g,
        ))
          out.links.push({
            to: l[1].replace(/\\(.)/g, '$1'),
            // `\n` is a line break; a backslash before anything else is let go of.
            label: (l[2] ?? '').replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c)),
            ...linkLook(l[3] ?? ''),
          });
        break;
      case 'TITLE':
        d.title = v;
        break;
      case 'SUBTITLE':
        d.subtitle = v;
        break;
      case 'AUTHORS':
        persons.author = readAuthors(raw);
        break;
      case 'EDITORS':
        persons.editor = readAuthors(raw);
        break;
      case 'TRANSLATORS':
        persons.translator = readAuthors(raw);
        break;
      case 'ILLUSTRATORS':
        persons.illustrator = readAuthors(raw);
        break;
      case 'CONTRIBUTORS':
        persons.other = readAuthors(raw);
        break;
      case 'DATE':
        d.date = v;
        break;
      case 'KEYWORDS':
        d.keywords = readList(raw);
        break;
      case 'TEMPLATE':
        d.template = v;
        break;
      case 'STYLE':
        d.style = v;
        break;
      case 'LANGUAGE':
        d.language = v;
        break;
      case 'IDENTIFIERS': {
        const ids: Record<string, string> = {};
        for (const [k, val] of readKv(raw)) if (typeof val === 'string') ids[k] = val;
        d.identifiers = ids;
        break;
      }
      case 'ANONYMOUS': {
        const b = bool(v);
        if (b !== undefined) d.anonymous = b;
        break;
      }
      case 'LOOK': {
        // How a document was made to look, as files written before say it: of it the reference style alone is the document's.
        const look = jsonOf(raw) as { style?: unknown } | null;
        if (look && typeof look.style === 'string' && look.style) d.style ??= look.style;
        break;
      }
      case 'PRINT': {
        const print = jsonOf(raw);
        if (print && typeof print === 'object' && !Array.isArray(print))
          d.print = print as PrintAsked;
        else if (raw) out.unknown.push(line.trim());
        break;
      }
      case 'COMPOSITION': {
        const composition = jsonOf(raw);
        if (composition && typeof composition === 'object' && !Array.isArray(composition))
          d.composition = composition as CompositionChanges;
        else if (raw) out.unknown.push(line.trim());
        break;
      }
      case 'TIMELINE': {
        const t = jsonOf(raw);
        if (t && typeof t === 'object' && !Array.isArray(t)) out.timeline = t as TimelineSettings;
        else if (raw) out.unknown.push(line.trim());
        break;
      }
      case 'SOURCES': {
        const list = jsonOf(raw);
        const read = Array.isArray(list)
          ? list.flatMap((s) => {
              const id = s && typeof s === 'object' ? str((s as { id?: unknown }).id) : '';
              const source = id ? sourceOf(id, s) : null;
              return source ? [source] : [];
            })
          : [];
        if (read.length) out.sources = read;
        else if (raw) out.unknown.push(line.trim());
        break;
      }
      case 'ABOUT': {
        const about = aboutOf(jsonOf(raw));
        if (Object.keys(about).length) out.about = about;
        else if (raw) out.unknown.push(line.trim());
        break;
      }
      default:
        out.unknown.push(line.trim());
    }
  }
  const contributors = ROLES.flatMap((role) =>
    (persons[role] ?? []).map((person): Contributor => ({ ...person, role })),
  );
  if (contributors.length) d.contributors = contributors;
  return out;
}

// ---- the kinds of the project ----

/** A line of a drawer of kinds: `- Name :: key=value …`, the name as JSON where it would not read back. */
export function kindLine(name: string, said: [string, Value | null | undefined][]): string {
  const named = /^\s|\s$|::|^"|\n/.test(name) || !name ? JSON.stringify(name) : name;
  const rest = writeKv(said);
  return rest ? `- ${named} :: ${rest}` : `- ${named} ::`;
}

export function readKindLine(line: string): { name: string; said: Map<string, unknown> } | null {
  const m = /^\s*-\s+(.*)$/.exec(line);
  if (!m) return null;
  let rest = m[1];
  let name: string;
  if (rest.startsWith('"')) {
    const end = jsonEnd(rest, 0);
    if (end < 0) return null;
    try {
      name = JSON.parse(rest.slice(0, end));
    } catch {
      return null;
    }
    rest = rest.slice(end);
    const sep = /^\s*::(\s|$)/.exec(rest);
    if (!sep) return null;
    rest = rest.slice(sep[0].length);
  } else {
    const sep = /\s::(\s|$)/.exec(rest);
    if (!sep) return { name: rest.trim(), said: new Map() };
    name = rest.slice(0, sep.index).trim();
    rest = rest.slice(sep.index + sep[0].length);
  }
  return { name, said: readKv(rest) };
}

/** The drawer of the kinds of elements. */
export function writeElementKinds(kinds: KindRecord[]): string[] {
  return [
    ':ELEMENT_KINDS:',
    ...kinds.map((k) =>
      kindLine(k.name, [
        ['id', k.id],
        ['colour', k.colour],
        ['begins', k.begins],
        ['order', k.order],
        ['template', k.template ? { json: k.template } : undefined],
      ]),
    ),
    ':END:',
  ];
}

/** A label as a file says it: one of an earlier version may say what it was in the document, which is converted as it is opened. */
export type OrgKind = KindRecord & { basedOn?: string };

export function readElementKinds(lines: string[]): OrgKind[] {
  const out: OrgKind[] = [];
  for (const line of lines) {
    const got = readKindLine(line);
    if (!got || !got.name) continue;
    const { name, said } = got;
    const kind: OrgKind = {
      id: str(said.get('id')) || slug(name),
      name,
      colour: str(said.get('colour')) ?? 'grey',
      template: str(said.get('template')) ?? '',
      order: str(said.get('order')) ?? String(out.length),
    };
    const begins = str(said.get('begins'));
    if (begins) kind.begins = begins;
    const based = str(said.get('based-on'));
    if (based) kind.basedOn = based;
    out.push(kind);
  }
  return out;
}

/**
 * The names the blocks of the writer's own kinds are written by: the slug
 * of the name, and where that is taken, by a sign of Org's or ours or by
 * another kind, the slug with a number after it.
 */
export function ownSlugs(
  kinds: PassageKindRecord[],
  taken: (name: string) => boolean,
): Map<string, string> {
  const out = new Map<string, string>();
  const used = new Set<string>();
  for (const k of kinds) {
    const base = slug(k.name);
    let name = base;
    for (let n = 2; taken(name) || used.has(name); n++) name = `${base}-${n}`;
    used.add(name);
    out.set(k.id, name);
  }
  return out;
}

/** The drawer of the kinds of paragraph and of words of the writer's own. */
export function writeParagraphKinds(
  kinds: PassageKindRecord[],
  slugs: Map<string, string>,
): string[] {
  return [
    ':PARAGRAPH_KINDS:',
    ...kinds.map((k) => {
      const s = slugs.get(k.id) ?? slug(k.name);
      return kindLine(k.name, [
        ['id', k.id],
        ...(k.family === 'words' ? ([['words', true]] as [string, Value][]) : []),
        // One of paragraphs that is based on none says so, since by hand that is said of the ordinary one by nothing.
        ['based-on', k.basedOn || (k.family === 'words' ? undefined : false)],
        ['order', k.order],
        ['slug', s !== slug(k.name) ? s : undefined],
      ]);
    }),
    ':END:',
  ];
}

/** The kinds of paragraph and of words of the writer's own, and the names their blocks are written by. */
export function readParagraphKinds(lines: string[]): {
  kinds: PassageKindRecord[];
  slugs: Map<string, string>;
} {
  const kinds: PassageKindRecord[] = [];
  const slugs = new Map<string, string>();
  for (const line of lines) {
    const got = readKindLine(line);
    if (!got || !got.name) continue;
    const { name, said } = got;
    const kind: PassageKindRecord = {
      id: str(said.get('id')) || `own-${slug(name)}`,
      name,
      family: (said.get('words') === true ? 'words' : 'paragraph') as KindFamily,
      basedOn:
        bool(said.get('based-on')) === false
          ? ''
          : (str(said.get('based-on')) ?? (said.get('words') === true ? '' : ORDINARY)),
      order: str(said.get('order')) ?? String(kinds.length),
    };
    kinds.push(kind);
    slugs.set(kind.id, str(said.get('slug')) || slug(name));
  }
  return { kinds, slugs };
}

// ---- the document type an element holds ----

/** The document type an element holds, as a block of JSON. */
export function writeHeldType(held: HeldType): string[] {
  const body = JSON.stringify(held, null, 2).split('\n').map(escapeCodeLine);
  return ['#+BEGIN_SRC json :type', ...body, '#+END_SRC'];
}

/** A held document type from the lines of its block; nothing where they are not one. */
export function readHeldType(lines: string[]): HeldType | null {
  return cleanHeldType(jsonOf(lines.map(unescapeCodeLine).join('\n')));
}

/** What an element says of its pages, as a block of JSON. */
export function writePages(said: PagesSaid): string[] {
  const body = JSON.stringify(said, null, 2).split('\n').map(escapeCodeLine);
  return ['#+BEGIN_SRC json :pages', ...body, '#+END_SRC'];
}

/** The same from the lines of its block; nothing where they say nothing of pages. */
export function readPages(lines: string[]): PagesSaid | null {
  return cleanPagesSaid(jsonOf(lines.map(unescapeCodeLine).join('\n')));
}

// ---- reference styles ----

/** A reference style the project holds, as a block of its CSL named by its id. */
export function writeStyle(id: string, style: HeldStyle): string[] {
  return [
    `#+BEGIN_SRC xml :style ${id}`,
    ...style.xml.split('\n').map(escapeCodeLine),
    '#+END_SRC',
  ];
}

/** A reference style from the lines of its block, titled as it says it is; nothing where there is no style in them. */
export function readStyle(id: string, lines: string[]): HeldStyle | null {
  const xml = lines.map(unescapeCodeLine).join('\n');
  if (!/<style[\s>]/.test(xml)) return null;
  const said = /<title>([^<]*)<\/title>/.exec(xml)?.[1]?.trim() ?? '';
  const title = said
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
  return { id, title, xml };
}

// ---- comments ----

const SETTLED = ' (settled)';

/**
 * The head of a note: when, who, and on which words, as the record has it:
 * `[2026-10-12 Robert] on "gods before men":`. The author is written as
 * JSON where a bracket or a quote would end the head too soon.
 */
function noteHead(note: OrgNote, words: string | null | undefined): string {
  const author =
    /^[^\s"\]\\][^\]\\]*$/.test(note.author) && note.author === note.author.trim()
      ? note.author
      : JSON.stringify(note.author);
  const date = note.date.replace(/\s+/g, '') || '-';
  const on = words !== undefined && words !== null ? ` on ${JSON.stringify(words)}:` : '';
  return `[${date} ${author}]${on}`;
}

/**
 * What a note says, as lines: the first after its head, each further one
 * indented under it, with a backslash where it would read as something
 * else; `(settled)` after the last note of a settled thread.
 */
function noteLines(text: string, indent: string, last: boolean, resolved: boolean): string[] {
  const lines = text.split('\n');
  const n = lines.length - 1;
  // Words that end as a settled thread does, where it is not that, keep a backslash.
  if (!(last && resolved) && lines[n].endsWith('(settled)'))
    lines[n] = `${lines[n].slice(0, -'(settled)'.length)}\\(settled)`;
  if (last && resolved) lines[n] += SETTLED;
  return lines.map((l, k) => {
    if (!k) return l ? ` ${/^(\\|:|on ")/.test(l) ? '\\' : ''}${l}` : '';
    return `${indent}${/^[\s\-:\\]/.test(l) || !l ? '\\' : ''}${l}`;
  });
}

/** The drawer of an element's comments; nothing where it has none. */
export function writeComments(threads: OrgThread[]): string[] {
  if (!threads.length) return [];
  const out = [':COMMENTS:'];
  for (const t of threads) {
    t.notes.forEach((note, k) => {
      const last = k === t.notes.length - 1;
      const [first, ...rest] = noteLines(note.text, k ? '      ' : '    ', last, t.resolved);
      if (!k) out.push(`- ${noteHead(note, t.words)}${first}`);
      else out.push(`  - ${noteHead(note, undefined)}${first}`);
      out.push(...rest);
    });
  }
  out.push(':END:');
  return out;
}

/** The comments of an element from the lines of its drawer. */
export function readComments(lines: string[], element: string): OrgThread[] {
  const out: OrgThread[] = [];
  let note: OrgNote | null = null;
  const head = /^(\s*)-\s+\[(\S+)\s+("(?:\\.|[^"\\])*"|[^\]]*)\](.*)$/;
  for (const line of lines) {
    const m = head.exec(line);
    if (m) {
      let author = m[3].trim();
      if (author.startsWith('"'))
        try {
          author = JSON.parse(author);
        } catch {
          // As it is.
        }
      let rest = m[4];
      let words: string | null = null;
      const on = /^\s+on\s+("(?:\\.|[^"\\])*"):/.exec(rest);
      if (on) {
        try {
          words = JSON.parse(on[1]);
        } catch {
          words = on[1].slice(1, -1);
        }
        rest = rest.slice(on[0].length);
      }
      // A colon after the head where it is on no words is not part of what is said.
      if (!on && rest.startsWith(':')) rest = rest.slice(1);
      if (rest.startsWith(' ')) rest = rest.slice(1);
      if (rest.startsWith('\\')) rest = rest.slice(1);
      note = { author, date: m[2] === '-' ? '' : m[2], text: rest };
      if (!m[1] || !out.length) out.push({ element, words, resolved: false, notes: [note] });
      else out[out.length - 1].notes.push(note);
      continue;
    }
    if (!note) continue;
    const t = line.replace(/^\s+/, '');
    note.text += `\n${t.startsWith('\\') ? t.slice(1) : t}`;
  }
  for (const t of out) {
    const last = t.notes[t.notes.length - 1];
    if (last.text.endsWith(SETTLED) && !last.text.endsWith(`\\${SETTLED.trim()}`)) {
      last.text = last.text.slice(0, -SETTLED.length);
      t.resolved = true;
    } else if (last.text === SETTLED.trim()) {
      last.text = '';
      t.resolved = true;
    }
    for (const n of t.notes)
      if (n.text.endsWith('\\(settled)')) n.text = `${n.text.slice(0, -10)}(settled)`;
  }
  return out;
}
