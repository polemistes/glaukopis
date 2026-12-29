// Checks the templates that come with the application, resources/templates/:
// that every file reads as JSON and is named by its id, that it uses only
// the fields of src/lib/api/templates.ts, that its contents name only the
// generated parts and the kinds of elements of the catalogue, its
// kinds of passage only those there are, the keys of its kinds digits that
// give kinds of paragraph of the catalogue (0 only text), that a type which
// says its kinds in its design says all of them, each with its name as a word
// of the program and in one of the two menus at least, with its ordinary one
// among them and no key for a kind that it does not have,
// its group one of the groups, its outputs only the targets there are, that what it is based on exists, that
// the reference style it names exists, that its design is an object,
// that each option of its choices is an id with a piece of design (the
// core's tests hold every design to be one that can be read), that each of its
// elements has an id and a name, and that the boxes of its design name no element that
// neither it nor what it is based on brings. The root,
// plain, is valid as a base whether or not its file is present.
//
//   node scripts/check-templates.mjs
//
// Exits with 1 where there is a fault.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'resources');
const templatesDir = join(root, 'templates');
const cslDir = join(root, 'csl');

const ROOT = 'plain';
const FIELDS = new Set([
  'id', 'name', 'group', 'source', 'basedOn', 'style', 'called', 'design', 'choices',
  'elements', 'contents', 'kinds', 'passageKinds', 'kindKeys', 'requirements', 'outputs',
]);
const REQUIRED = ['id', 'name', 'group', 'contents', 'kinds', 'passageKinds', 'requirements', 'outputs'];
const SOURCE_FIELDS = ['name', 'url', 'checked', 'confidence', 'notes'];
const GROUPS = new Set(['plain', 'article', 'book', 'fiction', 'stage', 'poetry', 'other', 'journal', 'publisher', 'style-guide', 'own']);
/** The groups that are left aside for now (`src/lib/document/publication-types.svelte.ts`). */
const NOT_OFFERED = new Set(['journal', 'publisher', 'style-guide']);
const PARTS = new Set(['half-title', 'title-page', 'keywords', 'contents', 'list-of-figures', 'list-of-tables', 'body', 'notes', 'bibliography']);
const KINDS = new Set([
  'front-section', 'back-section', 'own-page', 'cover',
  'abstract', 'dedication', 'epigraph', 'copyright', 'foreword', 'preface', 'cast', 'setting', 'standfirst', 'recipient',
  'acknowledgements', 'appendix', 'afterword', 'glossary', 'about-the-author', 'signature', 'blurb',
]);
/** The points of lists: what every text has, and no kinds that a type says. */
const POINTS = new Set(['item', 'numbered', 'todo']);
/** The kinds of paragraph of the catalogue that a type can bring, and those of words. */
const PARAGRAPH_KINDS = new Set([
  'text', 'quote', 'attribution', 'epigraph', 'line', 'speaker', 'direction',
  'scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition',
  'headword', 'gloss', 'code', 'break', 'draft',
]);
const WORD_KINDS = new Set(['foreign', 'title', 'term', 'mention']);
/** What the design of a type says of a kind: the menu of paragraphs is not among it, since `passageKinds` says that. */
const KIND_FIELDS = new Set(['name', 'basedOn', 'begins', 'wordsMenu', 'printed', 'asWritten']);
/** The words that the window names the kinds by, each as a sign for it. */
const KIND_NAMES = new Set(
  [...readFileSync(join(root, '..', 'locales', 'en', 'editor.ftl'), 'utf8').matchAll(/^(editor-[\w-]+) =/gm)].map(([, name]) => `@${name}`),
);
const REQUIREMENT_FIELDS = ['words', 'abstractWords', 'keywords', 'anonymous', 'note'];
/** Said where the notes are counted in the limit of words, and nowhere else. */
const WITH_NOTES = 'withNotes';
const TARGETS = new Set(['pdf', 'docx', 'odt', 'latex', 'markdown', 'html', 'epub']);
const OUTPUT_FIELDS = new Set(['id', 'name', 'targets', 'places']);
const PLACES = new Set(['front', 'back', 'here', 'cover', 'none']);

/** The ids of the reference styles there are: those bundled, and those the index can fetch. */
function styles() {
  const ids = new Set();
  const bundled = join(cslDir, 'styles');
  if (existsSync(bundled)) {
    for (const f of readdirSync(bundled)) if (f.endsWith('.csl')) ids.add(f.slice(0, -4));
  }
  const index = join(cslDir, 'index.json');
  if (existsSync(index)) {
    for (const entry of JSON.parse(readFileSync(index, 'utf8'))) ids.add(entry.i);
  }
  return ids;
}

const STYLES = styles();
const files = readdirSync(templatesDir).filter((f) => f.endsWith('.json')).sort();
const ids = new Set(files.map((f) => f.slice(0, -5)));
const faults = [];
const fault = (file, what) => faults.push(`${file}: ${what}`);

const ELEMENT_FIELDS = new Set(['id', 'name', 'blocks', 'under']);
/** The elements that a type brings for its boxes, by their ids, with those of what it is based on and of the plain document. */
function elementsOf(id, seen = new Set()) {
  if (seen.has(id) || !ids.has(id)) return new Set();
  seen.add(id);
  let template = null;
  try {
    template = JSON.parse(readFileSync(join(templatesDir, `${id}.json`), 'utf8'));
  } catch {
    // Told of where that file itself is checked.
  }
  const own = Array.isArray(template?.elements) ? template.elements.map((one) => one?.id) : [];
  return new Set([...own, ...elementsOf(template?.basedOn, seen), ...elementsOf(ROOT, seen)]);
}
/** The elements that the boxes of a piece of design contain, by their ids; none of one that waits for an element. */
const contained = (of) =>
  !of || typeof of !== 'object'
    ? []
    : Object.entries(of).flatMap(([name, value]) =>
        name === 'carries' && value?.element ? [value.element] : contained(value),
      );

const isWord = (v) => typeof v === 'string' && v.length > 0;
const isCount = (v) => v === null || (Number.isInteger(v) && v >= 0);

for (const file of files) {
  let template;
  try {
    template = JSON.parse(readFileSync(join(templatesDir, file), 'utf8'));
  } catch (e) {
    fault(file, `does not read as JSON: ${e.message}`);
    continue;
  }
  if (!template || typeof template !== 'object' || Array.isArray(template)) {
    fault(file, 'is not an object');
    continue;
  }
  for (const field of Object.keys(template)) {
    if (!FIELDS.has(field)) fault(file, `has a field the template has not: ${field}`);
  }
  for (const field of REQUIRED) {
    if (template[field] === undefined) fault(file, `lacks ${field}`);
  }
  if (template.id !== file.slice(0, -5)) fault(file, `the id must be the name of the file, not ${JSON.stringify(template.id)}`);
  if (!isWord(template.name)) fault(file, 'no name');
  if (!GROUPS.has(template.group)) fault(file, `not a group: ${JSON.stringify(template.group)}`);
  if (template.group === 'own') fault(file, 'a template that comes with the application is not of the group own');

  if (template.source !== undefined) {
    const s = template.source;
    if (!s || typeof s !== 'object') fault(file, 'the source is not an object');
    else {
      for (const field of SOURCE_FIELDS) if (typeof s[field] !== 'string') fault(file, `the source lacks ${field}`);
      for (const field of Object.keys(s)) if (!SOURCE_FIELDS.includes(field)) fault(file, `the source has a field it has not: ${field}`);
    }
  }

  if (template.basedOn !== undefined) {
    if (!isWord(template.basedOn)) fault(file, 'basedOn is not an id');
    else if (template.basedOn === template.id) fault(file, 'is based on itself');
    else if (template.basedOn !== ROOT && !ids.has(template.basedOn)) fault(file, `is based on a template that is not here: ${template.basedOn}`);
  } else if (template.id !== ROOT) {
    fault(file, `is based on nothing, and only ${ROOT} is`);
  }
  if (template.design !== undefined && (!template.design || typeof template.design !== 'object' || Array.isArray(template.design))) {
    fault(file, 'the design is not an object');
  }
  // The few choices it names for itself: each an id and options, each option an id and a piece of design.
  if (template.choices !== undefined) {
    if (!Array.isArray(template.choices)) fault(file, 'choices is not a list');
    else
      for (const choice of template.choices) {
        if (!isWord(choice?.id) || !Array.isArray(choice.options) || !choice.options.length) {
          fault(file, `a choice has no id or no options: ${JSON.stringify(choice?.id)}`);
          continue;
        }
        for (const option of choice.options) {
          const design = option?.design;
          if (!isWord(option?.id) || !design || typeof design !== 'object' || Array.isArray(design))
            fault(file, `an option of ${choice.id} has no id or no design: ${JSON.stringify(option?.id)}`);
        }
      }
  }
  // What its boxes contain that is an element: each with an id that the design names it by, and a name.
  if (template.elements !== undefined) {
    if (!Array.isArray(template.elements)) fault(file, 'elements is not a list');
    else {
      const seen = new Set();
      const look = (one) => {
        if (!isWord(one?.id) || !isWord(one.name)) fault(file, `an element has no id or no name: ${JSON.stringify(one?.id)}`);
        else if (seen.has(one.id)) fault(file, `brings the element ${one.id} twice`);
        seen.add(one?.id);
        for (const field of Object.keys(one ?? {})) if (!ELEMENT_FIELDS.has(field)) fault(file, `an element has a field it has not: ${field}`);
        for (const field of ['blocks', 'under']) if (one?.[field] !== undefined && !Array.isArray(one[field])) fault(file, `${field} of the element ${one.id} is not a list`);
        if (Array.isArray(one?.under)) one.under.forEach(look);
      };
      template.elements.forEach(look);
    }
  }
  const brought = elementsOf(template.id);
  for (const id of new Set(contained([template.design, template.choices])))
    if (!brought.has(id)) fault(file, `a box contains an element that no type brings: ${id}`);
  if (template.style !== undefined && !STYLES.has(template.style)) {
    fault(file, `names a reference style that is neither bundled nor in the index: ${template.style}`);
  }
  for (const [part, words] of Object.entries(template.called ?? {})) {
    if (!['bibliography', 'notes'].includes(part) || !isWord(words)) fault(file, `called names no part that the program makes: ${part}`);
  }

  const inContents = new Set();
  if (!Array.isArray(template.contents)) fault(file, 'contents is not a list');
  else {
    for (const item of template.contents) {
      const keys = item && typeof item === 'object' ? Object.keys(item) : [];
      if (keys.length !== 1 || !['part', 'kind'].includes(keys[0])) {
        fault(file, `an item of contents is neither { part } nor { kind }: ${JSON.stringify(item)}`);
      } else if (item.part !== undefined && !PARTS.has(item.part)) {
        fault(file, `not a generated part: ${item.part}`);
      } else if (item.kind !== undefined && !KINDS.has(item.kind)) {
        fault(file, `not a kind of the catalogue: ${item.kind}`);
      } else if (item.kind !== undefined) inContents.add(item.kind);
    }
    const parts = template.contents.filter((i) => i && i.part).map((i) => i.part);
    for (const part of parts) {
      if (parts.indexOf(part) !== parts.lastIndexOf(part)) fault(file, `lists the part ${part} twice`);
    }
  }

  if (!Array.isArray(template.kinds)) fault(file, 'kinds is not a list');
  else {
    for (const kind of template.kinds) if (!KINDS.has(kind)) fault(file, `not a kind of the catalogue: ${kind}`);
    for (const kind of inContents) if (!template.kinds.includes(kind)) fault(file, `the contents place ${kind}, which kinds does not list`);
  }
  if (!Array.isArray(template.passageKinds)) fault(file, 'passageKinds is not a list');
  else for (const kind of template.passageKinds) if (!PARAGRAPH_KINDS.has(kind)) fault(file, `not a kind of paragraph: ${kind}`);
  // The kinds that it brings, each with all that is said of it. Those that are not offered for now say none.
  const inMenu = Array.isArray(template.passageKinds) ? template.passageKinds : [];
  const { kinds: brings, ordinary } = template.design ?? {};
  if (brings !== undefined) {
    if (!brings || typeof brings !== 'object' || Array.isArray(brings)) fault(file, 'the kinds of the design are not an object');
    else {
      for (const [kind, said] of Object.entries(brings)) {
        if (!PARAGRAPH_KINDS.has(kind) && !WORD_KINDS.has(kind)) fault(file, `brings a kind there is not: ${kind}`);
        for (const field of Object.keys(said ?? {})) if (!KIND_FIELDS.has(field)) fault(file, `says of ${kind} what is not said of a kind: ${field}`);
        if (!KIND_NAMES.has(said?.name)) fault(file, `the name of ${kind} is no word of the program: ${said?.name}`);
        if (said?.basedOn !== undefined && !Object.hasOwn(brings, said.basedOn)) fault(file, `${kind} is based on a kind that the type does not bring: ${said.basedOn}`);
        if (!inMenu.includes(kind) && said?.wordsMenu !== true) fault(file, `${kind} stands in neither menu`);
      }
      for (const kind of inMenu) if (!Object.hasOwn(brings, kind)) fault(file, `the menu has a kind that the type does not bring: ${kind}`);
    }
    if (!inMenu.includes(ordinary)) fault(file, `the ordinary kind is none that the type brings: ${ordinary}`);
  } else if (!NOT_OFFERED.has(template.group)) fault(file, 'brings no kinds, not even its ordinary one');
  if (template.kindKeys !== undefined) {
    const keys = template.kindKeys;
    if (!keys || typeof keys !== 'object' || Array.isArray(keys)) fault(file, 'kindKeys is not an object');
    else {
      const given = new Set();
      for (const [digit, kind] of Object.entries(keys)) {
        if (!/^[0-9]$/.test(digit)) fault(file, `kindKeys has a key that is not a digit: ${digit}`);
        else if (digit === '0' && kind !== 'text') fault(file, `Ctrl+Alt+0 is text, not ${kind}`);
        else if (!POINTS.has(kind) && !(brings ? inMenu.includes(kind) : PARAGRAPH_KINDS.has(kind))) {
          fault(file, `Ctrl+Alt+${digit} gives what is no kind of paragraph there: ${kind}`);
        } else if (given.has(kind)) fault(file, `${kind} has two keys`);
        given.add(kind);
      }
    }
  }

  const r = template.requirements;
  if (!r || typeof r !== 'object') fault(file, 'requirements is not an object');
  else {
    for (const field of Object.keys(r)) if (![...REQUIREMENT_FIELDS, WITH_NOTES].includes(field)) fault(file, `a requirement there is not: ${field}`);
    for (const field of ['words', 'abstractWords', 'keywords']) {
      if (!isCount(r[field])) fault(file, `requirements.${field} is neither null nor a count`);
    }
    if (WITH_NOTES in r && (r[WITH_NOTES] !== true || !r.words)) fault(file, 'requirements.withNotes is said where no notes are counted');
    if (typeof r.anonymous !== 'boolean') fault(file, 'requirements.anonymous is not true or false');
    if (typeof r.note !== 'string') fault(file, 'requirements.note is not text');
  }

  if (!Array.isArray(template.outputs) || template.outputs.length === 0) fault(file, 'outputs is not a list of at least one');
  else {
    for (const output of template.outputs) {
      if (!output || typeof output !== 'object') {
        fault(file, 'an output is not an object');
        continue;
      }
      for (const field of Object.keys(output)) if (!OUTPUT_FIELDS.has(field)) fault(file, `an output has a field it has not: ${field}`);
      if (!isWord(output.id)) fault(file, 'an output has no id');
      if (!Array.isArray(output.targets) || output.targets.length === 0) fault(file, `the output ${output.id} has no targets`);
      else for (const t of output.targets) if (!TARGETS.has(t)) fault(file, `not a target: ${t}`);
      if (output.places !== undefined) {
        if (!Array.isArray(output.places)) fault(file, `the places of the output ${output.id} are not a list`);
        else for (const p of output.places) if (!PLACES.has(p)) fault(file, `not a place: ${p}`);
      }
    }
    if (!template.outputs.some((o) => o && o.id === 'document')) fault(file, 'has no document output');
  }
}

if (faults.length > 0) {
  for (const f of faults) console.error(f);
  console.error(`${faults.length} faults in ${files.length} templates`);
  process.exit(1);
}
console.log(`${files.length} templates checked, no faults`);
