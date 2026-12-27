export const meta = {
  name: 'review-code',
  description: 'One round of the review of the code: six read a part each, two try to disprove what they found',
  whenToUse: 'Part 4 of docs/plans/going-through-the-whole.md, one round at a time: args {round: 1} to {round: 4}',
  phases: [
    { title: 'Read', detail: 'six readers, a part of the program each' },
    { title: 'Disprove', detail: 'two who try to show that what was found is no fault' },
  ],
}

// The parts, in the order of what a fault would cost. Eight agents a round and no more: the owner wants the use to be within reason.
const ROUNDS = {
  1: {
    of: 'what the writer has written',
    parts: [
      ['project', 'src/lib/project/model and src/lib/state: the shared document (Yjs), its changes, undo, moving and deleting elements, what is read alike in every copy'],
      ['saving', 'crates/core/src/projects*, projectfile.rs, onefile.rs, sidefile.rs, readable.rs, changes.rs, and in src/lib: projects, home (saving, opening, closing), history: work that is lost or overwritten, a crash in the middle of writing, a full disk'],
      ['copying', 'copying, cutting, pasting, dragging and joining of elements, texts, images and boxes: src/lib/projects/portable.ts, src/lib/project (clipboard, elements), src/lib/editor (clipboard, paste), src/lib/pages/doing/copying.ts'],
      ['texts', 'the form of the texts: src/lib/project/model/schema.ts, blocks.ts, text.ts, src/lib/editor/base, src/lib/org, crates/document: whether everything a text can hold comes through storing, reading, the Org form and the core unchanged'],
      ['files', 'the library and its files: crates/core/src/library, crates/core/src/files, duplicates, src/lib/files, src/lib/library: a file that is lost, taken for another, or removed while something uses it'],
      ['notes', 'the Inbox, snippets, the notebook and surfaces: src/lib/notebook, src/lib/surfaces, crates/core/src/notebook, crates/core/src/surfaces*'],
    ],
  },
  2: {
    of: 'the pages',
    parts: [
      ['read', 'crates/pages/src/read: a document and its design made into what is to be set'],
      ['filling', 'crates/pages/src/set: filling.rs, down.rs, paging.rs, book.rs, feet.rs, figure.rs, table.rs, quarter.rs, same.rs, onward.rs: every word and image printed, once and in its order; pages followed through changes as those made anew'],
      ['lines', 'crates/pages/src/set, all the rest: lines, letters, around, shaped, keeping, ending, ties, rows, running, leads'],
      ['tell', 'crates/pages/src/tell and crates/core/src/pages: the drawing, the PDF (screen, press, archive, booklet), the map, what is told; the process that keeps the pages'],
      ['working', 'src/lib/pages: PagesView, taking, adjusting, writing, moving, doing, boxes, ties, adding'],
      ['designing', 'src/lib/pages: designs, levels, styles, everything, fields, kinds, all, panel, numbers, choosing; src/lib/document; crates/core/src/templates; resources/templates'],
    ],
  },
  3: {
    of: 'the text and what stands in it',
    parts: [
      ['editor', 'src/lib/editor without base, src/lib/text: the keys, the marks, the views of the text; what is done at every keystroke in a long text'],
      ['tables', 'src/lib/tables, src/lib/figures, captions, images in the text and in cells, src/lib/pictures'],
      ['references', 'src/lib/references, src/lib/library, crates/core/src/references*, styles, lookup/csl.rs: citations, notes, bibliographies, reference styles, works edited and joined'],
      ['pointing', 'cross-references, fields, counts, links and numbers that follow what they point at, in src/lib and crates: also when that is moved, copied or deleted'],
      ['finding', 'src/lib/search, src/lib/found, src/lib/spelling, src/lib/words, src/lib/languages, crates/core/src/found, spelling, languages'],
      ['commenting', 'src/lib/comments, src/lib/review, comparing texts, the marks of what was changed'],
    ],
  },
  4: {
    of: 'the window, and what is needless',
    parts: [
      ['frame', 'src/lib/frame, src/lib/home, src/lib/sides, src/lib/opened, src/lib/shell, src-tauri/src: windows, sides, tabs, the way back, keys that two things answer'],
      ['diagram', 'src/lib/diagram, src/lib/mindmaps, src/lib/timeline, src/lib/project without model'],
      ['viewer', 'src/lib/viewer, src/lib/files/view, crates/core/src/pdf, crates/core/src/images, src/lib/ocr with crates/core/src/ocr: reading and marking files; a file that is broken or very large'],
      ['dialogs', 'src/lib/settings, src/lib/print, src/lib/ui, src/lib/documents, src/lib/fonts, src/lib/i18n: every dialog and menu, what they do when they are closed in the middle'],
      ['twice', 'the whole program: the same rule or list written in two places that may come apart (window and engine, window and core), and comments, README.md files and the guide that say what is no longer so'],
      ['needless', 'the whole program: code, words, styles, settings, scripts and files that nothing uses any more. Show of each that nothing reaches it, also by a name made of parts'],
    ],
  },
}

const round = Number(args?.round ?? 1)
const { of, parts } = ROUNDS[round] ?? {}
if (!parts) throw new Error(`there is no round ${round}: 1 to 4`)

const MOST = 10
const FOUND = {
  type: 'object',
  required: ['findings', 'read'],
  properties: {
    read: { type: 'string', description: 'what was read closely, what lightly and what not at all' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        required: ['file', 'line', 'what', 'happens', 'costs', 'shown'],
        properties: {
          file: { type: 'string' },
          line: { type: 'integer' },
          what: { type: 'string', description: 'the fault, in a sentence' },
          happens: { type: 'string', description: 'what a person does, step by step, and what then goes wrong' },
          costs: { type: 'string', enum: ['work is lost', 'wrong on the pages', 'crash or hang', 'does not do what it says', 'slow', 'needless', 'says what is not so'] },
          shown: { type: 'string', description: 'the test that would fail today: where it would stand and what it would hold' },
        },
      },
    },
  },
}
const JUDGED = {
  type: 'object',
  required: ['verdicts'],
  properties: {
    verdicts: {
      type: 'array',
      items: {
        type: 'object',
        required: ['number', 'verdict', 'why'],
        properties: {
          number: { type: 'integer' },
          verdict: { type: 'string', enum: ['fault', 'no fault', 'a choice', 'not certain'] },
          why: { type: 'string', description: 'by the code that was read, with files and lines' },
        },
      },
    },
  },
}

const RULES = `You only read: change no file, build nothing, run no test and start no program. git log, git diff, grep and reading are free. Search and read in this project alone, never the whole disk or the home folder.
Read the README.md of the part first, then its code. What was changed since 2026-12-20 is read closely, the rest more lightly.
Sharing and working together, synchronization, the phone, the import of files and the export to Word, LibreOffice, LaTeX, web and e-books are left out, but for what could lose someone's work.
What docs/plans/page-engine-doubts.md, docs/plans/chosen-from-the-doubts.md and docs/plans/what-the-trials-showed.md name is known already.`

phase('Read')
const read = (await parallel(parts.map(([name, what]) => () =>
  agent(`You review a part of the program Glaukopis for faults. Your part: ${what}

${RULES}

Look for what goes wrong for the person who writes: work that is lost, words or images that are printed twice, wrongly or not at all, crashes and hangs, an action that does something else than it says or that undo does not take back, what goes wrong at the edges (nothing, one, very many, an empty name, other scripts than the Latin), what is done in proportion to the whole text at every keystroke.
Only what you can say exactly how happens. No remarks on style, no wishes, no "might". Follow the code to its end before you name it: most of what looks wrong is taken care of elsewhere. At most ${MOST}, those that cost most first; none at all is a good answer.`,
    { label: `read:${name}`, phase: 'Read', schema: FOUND })
    .then((r) => r && { name, ...r }))))
  .filter(Boolean)

for (const [name] of parts) if (!read.some((r) => r.name === name)) log(`${name} was not read: its reader gave nothing back`)
const all = read.flatMap((r) => r.findings.slice(0, MOST).map((f) => ({ ...f, part: r.name })))
const dropped = read.reduce((n, r) => n + Math.max(0, r.findings.length - MOST), 0)
if (dropped) log(`${dropped} more were found than the ${MOST} a reader may hand over, and are left out`)
log(`Round ${round}, ${of}: ${all.length} found by ${read.length} readers`)
if (!all.length) return { round, of, read: read.map(({ name, read }) => ({ name, read })), faults: [], choices: [], uncertain: [], refuted: 0 }

phase('Disprove')
// Each of the two gets what other parts found beside each other, so that the same fault found twice is seen.
const numbered = all.map((f, number) => ({ number, ...f }))
const halves = [0, 1].map((half) => numbered.filter((_, i) => i % 2 === half)).filter((h) => h.length)
const verdicts = (await parallel(halves.map((half, i) => () =>
  agent(`Others say that these are faults in the program Glaukopis. Try to show of each that it is none: that it cannot happen, that it is taken care of elsewhere, or that it is meant so (CLAUDE.md, the README.md of the part, docs/guide.md, a test that holds it). Say "fault" only where you have followed the code yourself and found that it does happen; "a choice" where the program does what it is meant to and someone might wish it otherwise; "not certain" where only the running program can tell.

${RULES}

${JSON.stringify(half, null, 1)}`,
    { label: `disprove:${i + 1}`, phase: 'Disprove', schema: JUDGED }))))
  .filter(Boolean).flatMap((v) => v.verdicts)

const judged = numbered.map((f) => ({ ...f, ...(verdicts.find((v) => v.number === f.number) ?? { verdict: 'not certain', why: 'nobody judged it' }) }))
const by = (verdict) => judged.filter((f) => f.verdict === verdict)
log(`${by('fault').length} faults, ${by('a choice').length} choices, ${by('not certain').length} not certain, ${by('no fault').length} disproved`)
return {
  round, of,
  read: read.map(({ name, read }) => ({ name, read })),
  faults: by('fault'), choices: by('a choice'), uncertain: by('not certain'), refuted: by('no fault').length,
}
