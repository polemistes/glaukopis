// What can be said of each thing: groups of fields, which the panel shows and the search finds. A field that has no use
// where it stands is `off`, and is grey.

const FONTS = ['Libertinus Serif', 'Libertinus Sans', 'Inter'].map((f) => [f, f]);
const COLOURS = ['#1f2528', '#ffffff', '#b0412f', '#b9832a', '#f3d675', '#4b7a4a', '#3f7174', '#1f3a5f', '#dcd8cf'];
const ALIGN = ['start', 'center', 'end', 'justify'].map((a, i) => [['left', 'center', 'right', 'justify'][i], `text-align-${a}`]);
const mm = (get, put, label, id, more = {}) => ({ id, label, type: 'num', unit: 'mm', step: 1, get: () => get() / MM, set: (v) => put(v * MM), ...more });

function textFields(get, put, all = true) {
  const f = (id, label, type, more = {}) => ({ id, label, type, get: () => get()[id], set: (v) => put({ [id]: v }), ...more });
  return [
    f('font', 'Font', 'select', { options: FONTS }),
    f('size', 'Size', 'num', { unit: 'pt', step: 0.5, least: 2 }),
    f('colour', 'Colour', 'colour'),
    { id: 'bi', label: 'Style', type: 'toggles', options: [['bold', 'bold'], ['italic', 'italic']], get: () => get(), set: (k) => put({ [k]: !get()[k] }) },
    ...(all
      ? [f('align', 'Alignment', 'icons', { options: ALIGN }), f('lead', 'Line spacing', 'num', { step: 0.05, least: 0.5 })]
      : []),
  ];
}
const nameField = (e) => ({ id: 'name', label: 'Name', type: 'text', get: () => e.title.t, set: (v) => (e.title.t = v) });
const typeField = (e) =>
  e.id === P().doc
    ? { id: 'type', label: 'Document type', type: 'menu', get: () => D().type, set: setType }
    : { id: 'type', label: 'Document type', type: 'select', options: [['', 'None'], ...ownNames(), ...typeNames()], get: () => e.type ?? '', set: (v) => (e.type = v || null) };
/** The document type is chosen: how the text looks, and in a new document that nothing was changed in, its pages too. */
function setType(t) {
  const doc = D();
  const old = doc.captions;
  if (doc.fresh && !P().loose.length) {
    // What the old type made for its boxes goes with it, but not what the writer has written in.
    const mine = (e) => e.by && toldIn(e) === e.was && el(e.in)?.in === P().doc;
    P().els = P().els.filter((e) => !mine(e));
    P().els = P().els.filter((e) => !(e.holder && e.in === P().doc && !under(e.id).length));
    settle(P(), P().doc, { ...design(t, P().doc), fresh: true, newIn: doc.newIn, author: doc.author });
    return captionsAnew(old, S.captions);
  }
  doc.type = t;
  doc.levels = [...TYPES[t].levels];
  doc.captions = { ...TYPES[t].captions };
  doc.choices = TYPES[t].own ? design(t, P().doc).choices : choicesOf(t);
  captionsAnew(old, S.captions);
  Object.assign(doc.styles.body, { font: TYPES[t].font, align: TYPES[t].align });
  for (const s of ['name', 'title', 'big', 'under']) if (doc.styles[s]) Object.assign(doc.styles[s], { font: TYPES[t].font, align: TYPES[t].name });
}

/** The margins of a page, or of all: what is not placed otherwise fills the room within them. */
function marginFields(page, scope) {
  const doc = D();
  const get = (id) => () => (page ? marginsOf(doc, page) : doc.margins)[id];
  const put = (id) => (v) => scope(id, (sc) => {
    if (sc === 'one') return void (saidHere(page).margins = { ...saidHere(page).margins, [id]: v });
    const at = sc === 'like' ? saidOfAlike(page) : null;
    for (const src of at ? [page.src] : allLists().flat()) for (const one of overs(src)) if (one.margins) delete one.margins[id];
    if (at) at.margins = { ...at.margins, [id]: v };
    else doc.margins[id] = v;
  });
  return [['inner', 'Inner'], ['outer', 'Outer'], ['top', 'Top'], ['foot', 'Bottom']].map(([id, label]) => mm(get(id), put(id), label, id));
}
const shownField = (page, b, label, scope) => {
  const all = D().master.find((m) => m.id === b);
  return {
    id: `shown-${b}`, label, type: 'switch', off: !all, get: () => !!all && !{ ...all, ...(page && alikeOf(page).over?.[b]), ...(page && saidOf(page).over?.[b]) }.gone,
    set: (v) => scope(`shown-${b}`, (sc) => (page ? sayOfBox({ k: 'box', p: page.id, b }, { gone: !v }, sc) : (all.gone = !v))),
  };
};

function groupsOf(ref) {
  const doc = D();
  if (!ref) return documentGroups(doc);
  if (ref.k === 'page') return pageGroups(doc, pg(ref.p));
  if (ref.k === 'box') return boxNow(ref)?.home ? figureGroups(ref, blockOf(boxNow(ref).home)) : boxGroups(ref);
  if (ref.make) return boxGroups(ref.up);
  if (ref.k === 'text') {
    const some = !span(ref).none;
    const get = () => styleOf(doc, paraOf(ref.i));
    const each = (said, sc) => (some ? marked(S.sel[0]).forEach(([p]) => sayOfPara(p.id, said, 'one')) : sayOfPara(ref.i, said, sc));
    const put = (said) => say(Object.keys(said)[0], (sc) => each(said, sc));
    const pt = (id, label) => ({ id, label, type: 'num', unit: 'pt', step: 1, get: () => get()[id], set: (v) => put({ [id]: v }) });
    // Of the words that are marked, or else of the paragraph that the cursor is in.
    const letters = some ? textFields(() => lookAt(S.sel[0]), (said) => sayOfMarked(S.sel[0], said), false) : textFields(get, put, false);
    const whole = textFields(get, put).filter((f) => ['align', 'lead'].includes(f.id));
    const e = listOf(ref.i) && elementOf(ref.i);
    return [
      ...(e ? [['', [nameField(e)]]] : []), ...fieldGroup(ref), ['Text', letters],
      ['Paragraph', [...whole, pt('before', 'Space before'), pt('after', 'Space after'), mm(() => get().indent, (v) => put({ indent: v }), 'Indent', 'indent')]],
    ];
  }
  const block = blockOf(ref.i);
  if (!block) return [];
  if (ref.k !== 'cell') return figureGroups(ref, block);
  const cells = (sc) => (sc === 'row' ? block.rows[ref.r] : sc === 'col' ? block.rows.map((r) => r[ref.c]) : [block.rows[ref.r][ref.c]]);
  const cell = cells('one')[0];
  const put = (id, fn) => {
    S.since.set(id, (to) => cells(to).forEach(fn));
    cells(S.scope).forEach(fn);
  };
  const whole = () => [...pieces()].find((p) => p.item.type === 'table' && p.item.block.id === ref.i)?.item.w ?? 1;
  return [['', [
    { id: 'bg', label: 'Background', type: 'colour', none: true, get: () => cell.bg, set: (v) => put('bg', (c) => (c.bg = v)) },
    mm(() => standsAt(ref)[0]?.w ?? 0, (v) => sizeColumn(block, ref.c, v / whole()), 'Column width', 'col', { step: 2 }),
    ...textFields(() => styleOf(doc, cell), (said) => put(Object.keys(said)[0], (c) => Object.assign(c.o, said))),
  ]]];
}

/** The field that the cursor stands at. */
function fieldGroup(ref) {
  const here = fieldHere(ref);
  if (!here) return [];
  const { p, at, f } = here;
  return [['Field', [{ id: 'field', label: 'Shows', type: 'select', options: fieldList().map(([k, t]) => [k, t, !saysHere(k)]), get: () => f, set: (v) => (p.t = p.t.slice(0, at) + FIELD[v] + p.t.slice(at + 1)) }]]];
}

function documentGroups(doc) {
  const page = set[Math.max(0, pageHere())];
  const all = (_, apply) => apply('all');
  const style = (s) => [
    () => doc.styles[s],
    (said) => {
      for (const p of allParas()) if ((doc.styles[p.s]?.like ?? p.s) === s) for (const k of Object.keys(said)) delete p.o[k];
      Object.assign(doc.styles[s], said);
    },
  ];
  const e = el(P().doc);
  // Boxes is what it is from the start, also before there is one; any other element of what is typeset can be chosen.
  const holder = under(P().doc).find((one) => one.holder);
  const inside_ = (i, deep) => under(i).flatMap((one) => (one === holder ? [] : [[one.id, `${'\u2003'.repeat(deep)}${nameOfEl(one)}`], ...inside_(one.id, deep + 1)]));
  const places = [[P().doc, nameOfEl(e)], ...inside_(P().doc, 1)];
  return [
    ['', [
      nameField(e), { id: 'author', label: 'Author', type: 'text', get: () => doc.author ?? '', set: (v) => (doc.author = v) }, typeField(e),
      { id: 'new-in', label: 'New texts in', type: 'select', options: [['', holder ? nameOfEl(holder) : 'Boxes'], ...places], get: () => D().newIn ?? '', set: (v) => (D().newIn = v || null) },
    ]],
    ...(doc.levels.length ? [['Levels', doc.levels.map((name, k) => ({ id: `level-${k}`, label: `${k + 1}`, type: 'text', get: () => doc.levels[k], set: (v) => (doc.levels[k] = v || TYPES[doc.type].levels[k]) }))]] : []),
    ...choiceGroups(),
    ['Captions', [['image', 'Images'], ['table', 'Tables'], ['equation', 'Equations']].map(([sort, label]) => ({ id: `caption-${sort}`, label, type: 'text', get: () => shownWords(doc.captions?.[sort] ?? ''), set: (v) => ((doc.captions ??= {})[sort] = readWords(v)) }))],
    ['Text', textFields(...style('body')).filter((f) => ['font', 'size', 'align', 'lead'].includes(f.id))],
    [`${levelName()}s`, textFields(...style('name')).filter((f) => ['font', 'size', 'colour', 'align'].includes(f.id)).map((f) => ({ ...f, id: `name-${f.id}` }))],
    ['Pages', [
      { id: 'single', label: 'Single pages', type: 'switch', get: () => !doc.facing, set: (v) => (doc.facing = !v) },
      { id: 'first-page', label: 'First page', type: 'choice', off: !doc.facing, options: [[true, 'Left'], [false, 'Right']], get: () => !!doc.firstLeft, set: (v) => (doc.firstLeft = v) },
      // With the spine at the other side the pages run the other way, and the first is as far into the first two as before.
      { id: 'spine', label: 'Spine', type: 'choice', off: !doc.facing, options: [['left', 'Left'], ['right', 'Right']], get: () => doc.spine ?? 'left', set: (v) => v !== (doc.spine ?? 'left') && ((doc.spine = v), (doc.firstLeft = !doc.firstLeft)) },
      mm(() => doc.w, (v) => (doc.w = Math.max(v, 40)), 'Width', 'page-w', { step: 5 }), mm(() => doc.h, (v) => (doc.h = Math.max(v, 40)), 'Height', 'page-h', { step: 5 }),
      { id: 'bg', label: 'Background', type: 'colour', get: () => doc.bg, set: (v) => { doc.bg = v ?? '#ffffff'; allLists().flat().flatMap(overs).forEach((p) => delete p.bg); } },
      shownField(page, 'head', 'Header', all), shownField(page, 'number', 'Page number', all),
    ]],
    ['Margins', marginFields(null, all)],
  ];
}

function pageGroups(doc, page) {
  if (!page || page.blank) return [];
  const beside = facingPage(page);
  const canFollow = laid(page) && !page.alike && !!textBefore(page);
  const chapter = chapterOn(page);
  return [
    ['Repeat', [{
      id: 'repeat', label: '', type: 'choice', options: [['', 'Off', page.chapter], ['one', 'This page', page.chapter], ['both', 'Both pages', page.chapter || (!beside && !page.both)]],
      get: () => (page.both ? 'both' : page.alike ? 'one' : ''), set: (v) => setRepeat(page, v),
    }]],
    ...(chapter ? [[nameOfEl(chapter), [{ id: 'own-pages', label: 'Pages of its own', type: 'switch', get: () => !!chapter.row, set: (v) => (ownPages(chapter, page, v), (S.sel = [{ k: 'page', p: setPages(doc)[page.n].id }])) }]]] : []),
    ['Position', [{
      id: 'follow', label: '', type: 'choice', options: [['text', 'Follows the text', !canFollow], ['page', 'Fixed', !laid(page)]],
      get: () => (page.src.follow || page.auto ? 'text' : 'page'), set: (v) => (v === 'text') !== !!page.src.follow && pageFollows(page, v === 'text'),
    }]],
    ...(page.gaps?.length ? [['Taken out', page.gaps.map((b) => ({
      id: `gap-${b.id}`, label: `${nameOfBox(b)} ${nameWithin(b)}`.trim(), type: 'buttons', get: () => null, options: [['back', 'Put back', 'undo-2']], set: () => putBack(page, b.id),
    }))]] : []),
    ['Look', [
      { id: 'bg', label: 'Background', type: 'colour', get: () => groundOf(doc, page), set: (v) => say('bg', (sc) => {
        if (sc === 'like') overs(page.src).forEach((p) => delete p.bg), (saidOfAlike(page).bg = v ?? '#ffffff');
        else if (sc === 'all') (doc.bg = v ?? '#ffffff'), allLists().flat().flatMap(overs).forEach((p) => delete p.bg);
        else saidHere(page).bg = v ?? '#ffffff';
      }) },
      shownField(page, 'head', 'Header', say), shownField(page, 'number', 'Page number', say),
    ]],
    ['Margins', marginFields(page, say)],
  ];
}

function sizeColumn(block, c, share) {
  const beside = c + 1 < block.cols.length ? c + 1 : c - 1;
  const both = block.cols[c] + block.cols[beside];
  block.cols[c] = Math.max(0.08, Math.min(both - 0.08, share));
  block.cols[beside] = both - block.cols[c];
}

/** To the middle of the page, across or up and down: one thing, or several together. */
const centreField = (refs, off = false) => ({
  id: 'centre', label: 'Centre on page', type: 'buttons', off, options: [['x', 'Horizontally', 'align-center-vertical'], ['y', 'Vertically', 'align-center-horizontal']],
  get: () => null,
  set: (c) => {
    const all = refs.filter((ref) => ref.k === 'box' && boxNow(ref)).map((ref) => ({ ref, b: boxNow(ref), r: around(boxNow(ref)) }));
    const [side, size] = c === 'x' ? ['w', D().w] : ['h', D().h];
    const from = Math.min(...all.map(({ r }) => r[c]));
    const by = (size - Math.max(...all.map(({ r }) => r[c] + r[side])) - from) / 2;
    all.forEach(({ ref, b }) => say(`centre-${c}-${ref.b}`, (sc) => sayOfBox(ref, { x: b.x, y: b.y, w: b.w, [c]: b[c] + by }, sc)));
  },
});
/** How one sees the boxes of a text, and nothing of the document: so it is no step to undo, and holds for all of them. */
const linesField = { id: 'lines', label: 'Line between boxes', type: 'switch', go: true, get: () => S.lines, set: (v) => ((S.lines = v), keep('lines', v), draw()) };
/** Which box it is of those it goes on in, and the way to the one before and the one after. */
/** The boxes that one goes on in: those of a text, those that show the same image, or one box on all its pages. */
function goesThrough(ref) {
  const one = boxSet(ref);
  if (!one || one.b.from === 'master') return [];
  if (one.run) return one.run.boxes;
  const is = one.what === 'image' ? (b) => b.text === one.b.text : (b) => b.id === ref.b;
  return set.flatMap((page) => page.boxes.filter((at) => is(at.b)).map((at) => ({ pg: page, one: at })));
}
function runField(ref) {
  const all = goesThrough(ref);
  const k = all.findIndex((at) => at.pg.id === ref.p && at.one.b.id === ref.b);
  return {
    id: 'run', label: `Box ${k + 1} of ${all.length}`, type: 'buttons', go: true, get: () => null,
    options: [[-1, 'Previous', 'arrow-left', k < 1], [1, 'Next', 'arrow-right', k >= all.length - 1]],
    set: (way) => {
      const { pg: page, one } = all[k + way];
      take([boxRef(page.id, one.b.id)]);
      show(page.id);
    },
  };
}

const WRAPS = [['none', 'None'], ['round', 'Around'], ['over', 'Above and below']];
/** An image or a table of a text: in line, where it is written, or anywhere on the page of the text before or after it. */
function figureGroups(ref, block) {
  const f = block.fixed;
  const beside = textBeside(block);
  const it = f ?? block;
  const put = (said) => (f ? sayOfBox(ref, said) : Object.assign(block, said));
  const at = () => standsAt(ref)[0];
  const width = f
    ? mm(() => f.w, (v) => (f.w = Math.max(v, 10)), 'Width', 'w', { step: 2 })
    : mm(() => at()?.w ?? 0, (v) => (block.w = Math.min(1, Math.max(0.1, ((block.w ?? 1) * v) / (at()?.w || 1)))), 'Width', 'w', { step: 2 });
  const none = !beside.before && !beside.after;
  const to = (v) => {
    if (v === 'line') return void (f && S.sel.splice(0, 1, backInText(ref)));
    if (!f) return void S.sel.splice(0, 1, fixFigure(ref, v));
    Object.assign(f, v === 'free' ? { spot: v, x: at().x, y: at().y } : { spot: v });
  };
  const out = [
    ['Position', [
      {
        id: 'position', label: 'Place', type: 'choice', options: [['line', 'In line'], ['top', 'Top', none], ['foot', 'Bottom', none], ['free', 'Free', none]],
        get: () => (f ? f.spot : 'line'), set: to,
      },
      { id: 'at', label: 'Alignment', type: 'icons', off: f?.spot === 'free', options: ALIGN.slice(0, 3), get: () => (f?.spot === 'free' ? null : (block.at ?? 'center')), set: (v) => (block.at = v) },
      {
        id: 'side', label: 'On the page of', type: 'choice', options: [['before', 'Text before', !f || !beside.before], ['after', 'Text after', !f || !beside.after]],
        get: () => (f ? sideOf(block) : null), set: (v) => (f.side = v),
      },
      centreField([ref], f?.spot !== 'free'),
    ]],
    ['Size', [width, ...[captionField(block)]]],
    ['Text wrap', [
      { id: 'wrap', label: '', type: 'choice', options: WRAPS.map(([k, t]) => [k, t, k === 'none' && !f]), get: () => it.wrap ?? 'over', set: (v) => put({ wrap: v }) },
      mm(() => it.away ?? 9, (v) => put({ away: v }), 'Distance', 'away', { off: it.wrap === 'none' }),
    ]],
  ];
  const letters = (name, those, id = '') => those.length && out.push([name, textFields(() => styleOf(D(), those[0]), (said) => those.forEach((c) => Object.assign(c.o, said))).filter((one) => ['font', 'size', 'align'].includes(one.id)).map((one) => ({ ...one, id: `${id}${one.id}` }))]);
  if (block.type === 'table') letters('Text', block.rows.flat());
  if (block.caption) letters('Caption', [block.caption], block.type === 'table' ? 'caption-' : '');
  return out;
}

// ---- what a box contains ----

/** The boxes that a box can go on from: those of each text on its own page, and the last one before. A text never goes back. */
function goesOnFrom(ref) {
  const page = pg(ref.p);
  const out = [];
  let of = null;
  for (const run of set.runs?.values() ?? []) {
    const own = run.boxes.findIndex((at) => at.pg === page && at.one.b.id === ref.b);
    if (own > 0) of = `${run.boxes[own - 1].pg.id}|${run.boxes[own - 1].one.b.id}`;
    const others = run.boxes.filter((_, k) => k !== own);
    const before = others.filter((at) => at.pg.n < page.n).at(-1);
    const here = others.filter((at) => at.pg === page);
    const those = [...(before ? [before] : []), ...here];
    if (!those.length && others.length) those.push(others[0]);
    those.forEach((at) => {
      const same = here.length > 1 && at.pg === page ? ` (${here.indexOf(at) + 1})` : '';
      out.push([`on:${at.pg.id}|${at.one.b.id}`, `“${short(nameOfEl(run.e))}”, page ${at.pg.label}${same}`, at.pg.n > page.n]);
    });
  }
  return { options: out, of };
}
const short = (t) => (t.length > 24 ? `${t.slice(0, 22).trim()}…` : t);
/** A box goes on from another: its text goes through this box right after that one. */
function goOnFrom(ref, value) {
  const [p, b] = value.split('|');
  const from = boxNow({ p, b });
  const page = pg(ref.p);
  const here = (set.runs.get(from.text)?.boxes ?? []).filter((at) => at.pg === page && at.one.b.id !== ref.b).map((at) => at.one.b.id);
  here.splice(p === page.id ? here.indexOf(b) + 1 : 0, 0, ref.b);
  say('holds', (sc) => sayOfBox(ref, { text: from.text, each: false, seq: here.indexOf(ref.b) + 1 }, sc));
  if (here.length > 1) here.forEach((one, k) => one !== ref.b && sayOfBox({ ...ref, b: one }, { seq: k + 1 }));
}
function containsField(ref) {
  const b = boxNow(ref);
  const { options, of } = goesOnFrom(ref);
  const tree = (i, deep) => under(i).flatMap((e) => [[`e:${e.id}`, `${'\u2003'.repeat(deep)}${nameOfEl(e)}`, e.id !== b.text && !isFree(e) && !freeWithout(e, ref)], ...tree(e.id, deep + 1)]);
  return {
    id: 'holds', label: 'Contains', type: 'select', full: true, off: b.kind === 'line',
    options: [['', 'Nothing'], ['image', 'New image'], { group: 'Elements', options: tree(null, 0) }, { group: 'Goes on from', options }],
    get: () => (of ? `on:${of}` : b.text ? `e:${b.text}` : ''),
    set: (v) => {
      if (v.startsWith('on:')) return goOnFrom(ref, v.slice(3));
      const text = v === 'image' ? newElement('owl', imageElement('').blocks, { counts: 'on' }).id : v.startsWith('e:') ? v.slice(2) : null;
      say('holds', (sc) => sayOfBox(ref, { text, seq: null }, sc));
    },
  };
}
/** An element is also free where the box that is asked about is the one that has it, or a part of it, or what it is in. */
function freeWithout(e, ref) {
  const mine = boxNow(ref).text;
  const only = set.flatMap((page) => page.boxes).filter((one) => one.b.text === mine).length === 1;
  return only && isFree(e, mine);
}

/** The caption of an image or a table: a paragraph of its element, that goes along with it. It begins as the document says. */
const captionField = (block) => ({ id: 'caption', label: 'Caption', type: 'switch', get: () => !!block.caption, set: (v) => (block.caption = v ? (captionFor(block) ?? para('caption', 'Caption')) : null) });
/** Whether what is counted in the text of a box begins at 1, or goes on with the rest of what is typeset. */
const countField = (e) => ({ id: 'from-one', label: 'Count from 1', type: 'switch', off: e.id === P().doc || !counted(e), get: () => e.id === P().doc || e.counts !== 'on', set: (v) => (e.counts = v ? null : 'on') });
function boxGroups(ref) {
  const b = boxNow(ref);
  if (!b) return [];
  const what = contentOf(b);
  const page = pg(ref.p);
  const put = (id, said) => say(id, (sc) => sayOfBox(ref, said, sc));
  const f = (id, label, type, more = {}) => ({ id, label, type, get: () => boxNow(ref)[id], set: (v) => put(id, { [id]: v }), ...more });
  const line = b.kind === 'line';
  const e = b.text && el(b.text);
  const out = [];

  const first = line ? [] : [...(e ? [nameField(e)] : []), containsField(ref)];
  if (goesThrough(ref).length > 1) first.push(runField(ref), ...(what === 'text' ? [linesField] : []));
  if (b.from === 'like')
    first.push(
      { id: 'first', label: 'Begins here', type: 'switch', off: !page.k && !beginsHere(ref), get: () => beginsHere(ref), set: (v) => (v ? (keptBox(ref).b.begin = markAt(page, b)) : fromTheStart(ref)) },
      { id: 'last', label: 'Ends here', type: 'switch', get: () => endsHere(ref), set: (v) => setLast(ref, v) },
    );
  if (['like', 'master'].includes(b.from) && ['text', 'words'].includes(what))
    first.push({
      id: 'each', label: 'On the next page', type: 'choice', options: [['on', 'Goes on'], ['same', 'The same', what === 'text' && !canBeSame(ref)]],
      get: () => (what === 'words' ? 'same' : 'on'), set: (v) => (keptBox(ref).b.each = v === 'same'),
    });
  // A line in the box itself, at its foot or its top, where its text goes on on another page or comes from one.
  const line_ = (id, label, key, f_) => ({ id, label, type: 'switch', get: () => !!boxNow(ref)[key], set: (v) => {
    const words = v && !boxNow(ref)[id] ? goesLine(f_) : null;
    say(id, (sc) => sayOfBox(ref, { [key]: v, ...(words && { [id]: words }) }, sc));
  } });
  if (what === 'text') first.push(line_('foot', 'Continued on page', 'showFoot', 'next'), line_('head', 'Continued from page', 'showHead', 'previous'));
  if (what === 'image') first.push(captionField(e.blocks[0]));
  if (what === 'text') first.push({ id: 'heading', label: 'Heading', type: 'switch', get: () => e.heading, set: (v) => (e.heading = v) }, typeField(e));
  if (e && ['text', 'image', 'words'].includes(what)) first.push(countField(e));
  if (first.length) out.push(['', first]);
  const here = b.from === 'like' ? marksHere(ref) : [];

  // Of a box that comes on many pages it is what is said on this one that follows the text, or stays on the page.
  const canFollow = (['page', 'text'].includes(b.from) || here.length > 0) && !!textNear(page.n, b.x, b.y, b.text);
  out.push(['Page', [{
    id: 'follow', label: '', type: 'choice', options: [['text', 'Follows the text', !canFollow], ['page', 'Always this page']], get: () => (b.from === 'text' || here.some((m) => m.follow) ? 'text' : 'page'),
    set: (v) => (b.from === 'like' ? marksFollow(ref, v === 'text') : (v === 'text') !== (b.from === 'text') && follows(ref, v === 'text')),
  }]]);

  const paras = e && what !== 'image' ? textOf(e).filter((p) => p.type === 'para' && elementOf(p.id).title !== p) : [];
  if (paras.length) out.push(['Text', textFields(() => styleOf(D(), paras[0]), (said) => paras.forEach((p) => Object.assign(p.o, said)))]);

  out.push(['Place', [
    { id: 'mirror', label: 'Mirror on facing pages', type: 'switch', off: !canMirror(ref), get: () => canMirror(ref) && !boxNow(ref).same, set: (v) => mirror(ref, v) },
    ...(line ? [] : [{ id: 'fill', label: 'Fill the margins', type: 'switch', get: () => !!boxNow(ref).fill, set: (v) => put('place', v ? { fill: true, turn: 0 } : { x: boxNow(ref).x }) }]),
    mm(() => boxNow(ref).x, (v) => put('place', { x: v }), 'Left', 'x'), mm(() => boxNow(ref).y, (v) => put('place', { y: v }), 'Top', 'y'),
    mm(() => boxNow(ref).w, (v) => put('place', { w: Math.max(v, 1) }), 'Width', 'w'), mm(() => boxNow(ref).h, (v) => put('place', { h: Math.max(v, 0.3) }), 'Height', 'h'),
    f('turn', 'Rotation', 'num', { unit: '°', step: 15 }), centreField([ref]),
  ]]);
  if (!line) {
    const off = !['text', null].includes(what);
    out.push(['Columns', [
      f('cols', 'Columns', 'num', { step: 1, least: 1, most: 5, whole: true, off, get: () => boxNow(ref).cols ?? 1 }),
      mm(() => boxNow(ref).gap ?? 0, (v) => put('gap', { gap: v }), 'Between columns', 'gap', { off: off || (b.cols ?? 1) < 2 }),
      mm(() => boxNow(ref).inset, (v) => put('inset', { inset: v }), 'Room inside', 'inset', { off: what === 'image' }),
    ]]);
  }
  out.push(['Text wrap', [
    f('wrap', '', 'choice', { options: WRAPS }), mm(() => boxNow(ref).away, (v) => put('away', { away: v }), 'Distance', 'away', { off: b.wrap === 'none' }),
  ]]);
  out.push(['Look', line ? [f('bg', 'Colour', 'colour')] : [
    f('bg', 'Background', 'colour', { none: true }), f('border', 'Border', 'num', { unit: 'pt', step: 0.5, least: 0, get: () => boxNow(ref).border ?? 0 }),
    f('round', 'Shape', 'choice', { options: [[false, 'Square'], [true, 'Round']], get: () => !!boxNow(ref).round }),
  ]]);
  return out;
}
/** The box of a text that a box touches, or that is nearest to it. */
function touching(b, texts) {
  const off = ({ b: a }) => Math.max(a.x - b.x - b.w, b.x - a.x - a.w, 0) + Math.max(a.y - b.y - b.h, b.y - a.y - a.h, 0);
  return texts.reduce((x, y) => (!x || off(y) < off(x) ? y : x), null)?.b.id ?? null;
}

// ---- the search ----

const kinds = (...k) => k;
const FIND = [
  ...Object.entries({
    captions: 'figure table label number count',
    add: 'new insert extra', cut: 'move', copy: 'duplicate again same', paste: 'insert', delete: 'remove take away trash gone', front: 'over above layer order hidden forward',
    back: 'behind under below layer order backward', earlier: 'order before first move', later: 'order after move', goOn: 'continue link thread next box text room full', field: 'page number title insert continued on words', tie: 'step together translation same height', untie: 'loose',
  }).map(([act, words]) => ({ label: DO[act].name, words, act, of: act === 'add' ? 'Document' : ['earlier', 'later'].includes(act) ? 'Page' : ['front', 'back'].includes(act) ? 'Box, image' : ['tie', 'untie', 'field'].includes(act) ? 'Text' : act === 'goOn' ? 'Text box' : 'Box, image, page' })),
  { label: 'Document type', words: 'template kind novel report', f: 'type', k: kinds('box', 'doc'), of: 'Document, text box' },
  { label: 'Name', words: 'title element called rename', f: 'name', k: kinds('text', 'box', 'doc'), of: 'Element' },
  { label: 'New texts in', words: 'place elements tree under', f: 'new-in', k: kinds('doc'), of: 'Document' },
  ...[['Text', 'text'], ['Text box', 'box']].flatMap(([of, k]) => [
    { label: 'Font', words: 'letters typeface', f: 'font', k: [k], of }, { label: 'Size', words: 'larger smaller letters big small', f: 'size', k: [k], of }, { label: 'Colour', words: 'color red', f: 'colour', k: [k], of },
  ]),
  { label: 'Text', words: 'font size letters body larger smaller', f: 'size', k: kinds('doc'), of: 'Document' },
  { label: 'Line spacing', words: 'leading lines distance close room between', f: 'lead', k: kinds('text', 'box', 'doc'), of: 'Paragraph, box, document' },
  { label: 'Alignment', words: 'left right centre center justify middle', f: 'align', k: kinds('text', 'box', 'doc', 'cell'), of: 'Paragraph, box, document' },
  { get label() { return `${levelName()}s`; }, words: 'names headings titles size', f: 'name-size', k: kinds('doc'), of: 'Document' },
  { label: 'Begins here', words: 'first start from here on range', f: 'first', k: kinds('box'), of: 'Box' },
  { label: 'Ends here', words: 'last stop until range no more', f: 'last', k: kinds('box'), of: 'Box' },
  { label: 'On the next page', words: 'same every page repeat goes on continue runs text', f: 'each', k: kinds('box'), of: 'Text box' },
  { label: 'Continued on page', words: 'line foot goes on next more jump', f: 'foot', k: kinds('box'), of: 'Text box' },
  { label: 'Continued from page', words: 'line top comes previous jump', f: 'head', k: kinds('box'), of: 'Text box' },
  { label: 'Line between boxes', words: 'run thread connected follows order link', f: 'lines', k: kinds('box'), of: 'Text box' },
  { label: 'Heading', words: 'title name printed', f: 'heading', k: kinds('box'), of: 'Text box' },
  { label: 'Margins', words: 'edge edges room side near inner outer top bottom', f: 'inner', k: kinds('page', 'doc'), of: 'Document, page' },
  { label: 'Fill the margins', words: 'whole page room size', f: 'fill', k: kinds('box'), of: 'Box' },
  { label: 'Mirror on facing pages', words: 'same side left right outer inner margin opposite', f: 'mirror', k: kinds('box'), of: 'Box' },
  { label: 'Repeat', words: 'again every more pages text page', f: 'repeat', k: kinds('page'), of: 'Page' },
  { label: 'Pages of its own', words: 'opening first chapter section', f: 'own-pages', k: kinds('page'), of: 'Page' },
  { label: 'Page number', words: 'numbers folio', f: 'shown-number', k: kinds('page', 'doc'), of: 'Document, page' },
  { label: 'Header', words: 'running head top', f: 'shown-head', k: kinds('page', 'doc'), of: 'Document, page' },
  { label: 'Choices', words: 'option variant page size type of my own new choice', f: 'new-choice', k: kinds('doc'), of: 'Document' },
  { label: 'Captions', words: 'figure table equation label number count image', f: 'caption-image', k: kinds('doc'), of: 'Document' },
  { label: 'Count from 1', words: 'number figure begin again restart', f: 'from-one', k: kinds('box'), of: 'Text box, image box' },
  { label: 'Levels', words: 'chapter part section act scene called name', f: 'level-0', k: kinds('doc'), of: 'Document' },
  { label: 'Single pages', words: 'facing spread two sides', f: 'single', k: kinds('doc'), of: 'Document' },
  { label: 'First page', words: 'left right side begin start', f: 'first-page', k: kinds('doc'), of: 'Document' },
  { label: 'Spine', words: 'binding left right direction side', f: 'spine', k: kinds('doc'), of: 'Document' },
  { label: 'Page size', words: 'paper format width height a4', f: 'page-w', k: kinds('doc'), of: 'Document' },
  { label: 'Background', words: 'colour color ground fill dark sheet paper', f: 'bg', k: kinds('box', 'page', 'cell', 'doc'), of: 'Document, page, box, cell' },
  { label: 'Border', words: 'frame line edge', f: 'border', k: kinds('box'), of: 'Box' },
  { label: 'Shape', words: 'round circle square', f: 'round', k: kinds('box'), of: 'Box' },
  { label: 'Rotation', words: 'turn turned angle rotate', f: 'turn', k: kinds('box'), of: 'Box' },
  { label: 'Text wrap', words: 'around round text flow hide hides over beside', f: 'wrap', k: kinds('box', 'pic', 'table'), of: 'Box, image, table' },
  { label: 'Position', words: 'move foot bottom top place text page anchor fixed', f: 'position', k: kinds('pic', 'table', 'box'), of: 'Image, table' },
  { label: 'Follows the text', words: 'anchor fixed always this page position moves along', f: 'follow', k: kinds('box', 'page'), of: 'Box, page' },
  { label: 'Width', words: 'size wide larger smaller', f: 'w', k: kinds('box', 'pic', 'table'), of: 'Box, image, table' },
  { label: 'Column width', words: 'table column wider', f: 'col', k: kinds('cell'), of: 'Cell' },
  { label: 'Columns', words: 'text column number two', f: 'cols', k: kinds('box'), of: 'Box' },
  { label: 'Room inside', words: 'padding inset', f: 'inset', k: kinds('box'), of: 'Box' },
  { label: 'Contains', words: 'element content text goes on from continue', f: 'holds', k: kinds('box'), of: 'Box' },
  { label: 'Centre on page', words: 'center middle horizontally vertically align', f: 'centre', k: kinds('box', 'pic'), of: 'Box, image' },
  ...[['Text box', 'words'], ['Image box', 'imagebox'], ['Image', 'image'], ['Line', 'line'], ['Shape', 'shape']].map(([label, add]) => ({ label: `Add ${label.toLowerCase()}`, words: 'new insert box image picture circle', add, of: 'Page' })),
];
/** Where a setting that was found is: at what is selected, at what that is in, or of the document; nowhere, and it is grey. */
function whereOf(one) {
  if (one.add) return set.length ? { ref: null } : null;
  if (one.act) return CAN[kindNow()].includes(one.act) && DO[one.act].can() ? { ref: S.sel[0] } : null;
  const has = (ref) => groupsOf(ref).some(([, fields]) => fields.some((f) => f.id === one.f && !f.off));
  const way = S.sel.length === 1 ? pathOf(S.sel[0]).reverse() : [];
  const ref = way.find((r) => one.k.includes(r.k) && has(r));
  if (ref) return { ref };
  return one.k.includes('doc') && has(null) ? { ref: null } : null;
}
const foundNow = () => {
  const words = S.find.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hit = (f) => words.every((w) => `${f.label} ${f.words} ${f.of}`.toLowerCase().split(/[\s,]+/).some((one) => one.startsWith(w)));
  const first = (f) => (f.label.toLowerCase().split(' ').some((one) => one.startsWith(words[0])) ? 0 : 1);
  return FIND.filter(hit).sort((a, b) => first(a) - first(b)).slice(0, 9);
};
function go(one) {
  const at = whereOf(one);
  if (!at) return;
  S.find = '';
  $('#find').value = '';
  $('#find').blur();
  if (one.add) return startAdding(one.add);
  if (one.act) return DO[one.act].run($('#find'));
  if (!same(at.ref, S.sel[0]) || !at.ref) take(at.ref ? [at.ref] : []);
  S.flash = one.f;
  draw();
}
