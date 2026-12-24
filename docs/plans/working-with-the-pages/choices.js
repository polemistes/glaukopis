// The choices that a document type has, as *Page size* with *A5* and *A4*, and types of the writer's own. Both are made in a
// document with the same tools as anything else: a choice is what is said otherwise while one of its options is changed, and
// a type is the design of a document, with the elements in its Boxes. The types of the program have no other way.

const BETWEEN = '\u0001';
const NOT_THERE = '\u0002';
/** What of a design is no part of a choice. */
const BESIDE = ['choices', 'fresh', 'type', 'newIn', 'author'];

/** A design as one long list: each thing that is said, by the way to it. Boxes and pages are named by their ids. */
function listed(v, way = [], out = {}) {
  const at = way.join(BETWEEN);
  if (Array.isArray(v) && v.length && v.every((one) => one?.id)) {
    out[`${at}${BETWEEN}#`] = JSON.stringify(v.map((one) => one.id));
    for (const one of v) listed(one, [...way, one.id], out);
  } else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length) for (const [k, one] of Object.entries(v)) listed(one, [...way, k], out);
  else if (v !== undefined) out[at] = JSON.stringify(v);
  return out;
}
/** And the design that such a list is of. */
function unlisted(list) {
  const all = {};
  // What is said stands in a list of one, and all else are the ways to it.
  for (const [at, v] of Object.entries(list)) {
    const way = at.split(BETWEEN);
    const last = way.pop();
    let here = all;
    for (const k of way) here = !here[k] || Array.isArray(here[k]) ? (here[k] = {}) : here[k];
    if (!here[last] || Array.isArray(here[last])) here[last] = [JSON.parse(v)];
  }
  const made = (one) => {
    if (Array.isArray(one)) return one[0];
    if (one['#']) return one['#'][0].filter((i) => one[i]).map((i) => made(one[i]));
    return Object.fromEntries(Object.entries(one).map(([k, x]) => [k, made(x)]));
  };
  return made(all);
}
const designSaid = () => listed(Object.fromEntries(Object.entries(D()).filter(([k]) => !BESIDE.includes(k))));

/** The option that the document has: the one of which it has all; none, where something of it was changed since. */
function optionNow(c) {
  const now_ = designSaid();
  return c.options.find((o) => Object.entries(o.said).every(([at, v]) => (now_[at] ?? NOT_THERE) === v));
}
function chooseOption(c, o) {
  if (!o) return;
  const list = designSaid();
  for (const [at, v] of Object.entries(o.said)) v === NOT_THERE ? delete list[at] : (list[at] = v);
  const kept_ = Object.fromEntries(Object.entries(D()).filter(([k]) => BESIDE.includes(k)));
  P().docs[P().doc] = { ...unlisted(list), ...kept_ };
}

/** From now on, until it is done, what is changed in the whole is of this option alone. */
function changeOption(c, o) {
  if (optionNow(c) !== o) change(() => chooseOption(c, o));
  S.changing = { c: c.id, o: o.id, was: designSaid() };
  take([]);
}
function doneChanging() {
  const { c, o, was } = S.changing;
  S.changing = null;
  const choice = D().choices?.find((one) => one.id === c);
  const mine = choice?.options.find((one) => one.id === o);
  if (!mine) return draw();
  const now_ = designSaid();
  change(() => {
    for (const at of new Set([...Object.keys(was), ...Object.keys(now_)])) {
      const [before, after] = [was[at] ?? NOT_THERE, now_[at] ?? NOT_THERE];
      if (before === after) continue;
      mine.said[at] = after;
      // The others have it as it was.
      for (const other of choice.options) if (other !== mine) other.said[at] ??= before;
    }
  });
}
const changingTold = () => {
  const c = D().choices?.find((one) => one.id === S.changing.c);
  const o = c?.options.find((one) => one.id === S.changing.o);
  return o ? `${c.name}: ${o.name}` : '';
};
const unnamed = (what, list) => {
  for (let k = list.length + 1; ; k++) if (!list.some((one) => one.name === `${what} ${k}`)) return `${what} ${k}`;
};
function newChoice() {
  const all = (D().choices ??= []);
  const c = { id: id('c'), name: unnamed('Choice', all), options: [{ id: id('o'), name: 'Option 1', said: {} }] };
  all.push(c);
  S.choice = c.id;
}
/** A new option is as the document is now, until it is changed. */
function newOption(c) {
  const now_ = designSaid();
  const said = Object.fromEntries([...new Set(c.options.flatMap((o) => Object.keys(o.said)))].map((at) => [at, now_[at] ?? NOT_THERE]));
  c.options.push({ id: id('o'), name: unnamed('Option', c.options), said });
}

/** The choices of the document in the panel: each is chosen in, and opens to be changed. */
function choiceGroups() {
  const fields = (D().choices ?? []).flatMap((c) => {
    const at = optionNow(c);
    const open = S.choice === c.id;
    return [
      {
        id: `choice-${c.id}`, label: c.name, type: 'select', options: [...(at ? [] : [['', '']]), ...c.options.map((o) => [o.id, o.name])], get: () => optionNow(c)?.id ?? '',
        set: (v) => chooseOption(c, c.options.find((o) => o.id === v)), tools: [['open', 'pencil', open]], tool: () => ((S.choice = open ? null : c.id), draw()),
      },
      ...(open ? [
        { id: 'choice-name', label: 'Name', type: 'text', get: () => c.name, set: (v) => (c.name = v || c.name) },
        ...c.options.map((o, k) => ({
          id: `option-${o.id}`, label: `Option ${k + 1}`, type: 'text', get: () => o.name, set: (v) => (o.name = v || o.name),
          tools: [['change', 'pencil'], ['drop', 'trash-2', false, c.options.length < 2]],
          tool: (what) => (what === 'change' ? changeOption(c, o) : change(() => c.options.splice(k, 1))),
        })),
        {
          id: 'choice-more', label: '', type: 'buttons', get: () => null, options: [['option', 'New option', 'plus'], ['delete', 'Delete choice', 'trash-2']],
          set: (v) => (v === 'option' ? newOption(c) : (D().choices = D().choices.filter((one) => one !== c))),
        },
      ] : []),
    ];
  });
  return [['Choices', [...fields, { id: 'new-choice', label: '', type: 'buttons', get: () => null, options: [['new', 'New choice', 'plus']], set: newChoice }]]];
}

// ---- types of the writer's own ----

const typeNames = () => Object.keys(TYPES).filter((t) => !TYPES[t].own).map((t) => [t, t]);
const ownNames = () => Object.keys(TYPES).filter((t) => TYPES[t].own).map((t) => [t, t]);

/** The document as it is, saved as a type: its design with its row of pages, and the elements in its Boxes. */
function saveType(name) {
  const [doc, of] = [D(), P().doc];
  const holder = P().els.find((e) => e.in === of && e.holder);
  const els = P().els.filter((e) => holder && e !== holder && upFrom(e).includes(holder));
  const { fresh, newIn, author, ...plan } = clone(doc);
  const { font, align } = plan.styles.body;
  TYPES[name] = { own: true, font, align, name: plan.styles.name?.align ?? 'left', levels: [...plan.levels], captions: { ...plan.captions }, choices: plan.choices ?? [], plan, els: clone(els), of };
  doc.type = name;
}
/** The design that such a type gives, with elements and boxes of its own each time. What a box showed that is not in Boxes it waits for. */
function ownDesign(type, of) {
  const { plan, els, of: was } = TYPES[type];
  const theirs = (v, out = new Set()) => {
    if (v && typeof v === 'object') {
      if (typeof v.id === 'string') out.add(v.id);
      Object.values(v).forEach((one) => theirs(one, out));
    }
    return out;
  };
  const anew = new Map([...theirs({ plan, els })].map((one) => [one, id('n')]));
  // The header and the number of the program's types are known by their names.
  for (const b of plan.master) if (['head', 'number'].includes(b.id)) anew.delete(b.id);
  anew.set(was, of);
  const named = (one) => anew.get(one) ?? one;
  const renamed = (v) => {
    if (typeof v === 'string') return named(v);
    if (Array.isArray(v)) return v.map(renamed);
    return v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, one]) => [named(k), k === 'said' ? optionRenamed(one) : renamed(one)])) : v;
  };
  const optionRenamed = (said) => Object.fromEntries(Object.entries(said).map(([at, v]) => [at.split(BETWEEN).map(named).join(BETWEEN), v === NOT_THERE ? v : JSON.stringify(renamed(JSON.parse(v)))]));
  const made = renamed({ plan, els });
  const there = new Set([of, ...made.els.map((e) => e.id)]);
  const wait = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.text === 'string' && 'x' in v && !there.has(v.text)) v.text = null;
    Object.values(v).forEach(wait);
  };
  wait(made.plan);
  return { ...made.plan, type, made: made.els.map((e) => ({ ...e, by: type })) };
}
