import { yXmlFragmentToProseMirrorRootNode } from 'y-prosemirror';
import type { SnippetTree } from './tree/snippets.svelte';
import { describe, expect, it, vi } from 'vitest';
import type { FileView } from '$lib/api/files';
import type { InboxItem, InboxPart, NotebookFile } from '$lib/api/notebook';
import { bodySchema } from '$lib/project/model/schema';
import { nameFor } from '$lib/project/model/names';

vi.mock('$lib/api/notebook', () => ({ notebookTakeFiles: vi.fn(), notebookTakeImage: vi.fn() }));
vi.mock('$lib/ui/toast.svelte', () => ({ notifyError: vi.fn(), toasts: { show: vi.fn() } }));

const { snippetsOfInbox, madeOfInbox, addressAlone, cleanHtml } = await import('./inbox');
const { treeKeptNowhere } = await import('./tree/snippets.svelte');

const PNG = 'e'.repeat(64);

const view = (hash: string, name: string): FileView => ({
  hash,
  path: `files/${hash}/${name}`,
  name,
  kind: 'picture',
  size: 10,
  exists: true,
  folder: null,
  origin: null,
  added: '2026-11-15T10:00:00Z',
  width: 320,
  height: 200,
  alt: '',
  madeFrom: null,
  bookmarks: [],
  references: [],
});

const picture: NotebookFile = {
  file: view(PNG, 'owl.png'),
  shown: view(PNG, 'owl.png'),
  time: null,
  taken: null,
  place: null,
};

let things = 0;
const item = (over: Partial<InboxItem>): InboxItem => ({
  id: `thing${++things}`,
  kind: 'selection',
  url: 'https://example.org/owls/athena',
  title: 'The owl of Athena',
  when: '2026-11-15T12:00:00.000Z',
  text: '',
  html: '',
  alt: '',
  image: null,
  doc: null,
  files: [],
  device: '',
  app: '',
  ...over,
});

type Book = InstanceType<typeof SnippetTree>;

const docOf = (nb: Book, id: string) => {
  const node = yXmlFragmentToProseMirrorRootNode(nb.fragment(id)!, bodySchema);
  node.check();
  return node;
};

/** Everything a text holds, as JSON, to look through for what must not be there. */
const json = (nb: Book, id: string) => JSON.stringify(docOf(nb, id).toJSON());

/** The marks of every word of a text, by name, to look for one that must not be there. */
const marksOf = (nb: Book, id: string) => {
  const names = new Set<string>();
  docOf(nb, id).descendants((node) => {
    for (const m of node.marks) names.add(m.type.name);
  });
  return names;
};

/** The name a thing collected at a time is given where it is given none. */
const timeName = (when: string) => nameFor(when);

describe('things the plugin handed over, made snippets', () => {
  it('a selection is a text snippet named by its time, its words and links with the page as its source', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({
        text: 'The owl was hers. See more.',
        html: '<p>The <em>owl</em> was hers.</p><p>See <a href="/more">more</a>.</p>',
      }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('text');
    expect(snippet.name).toBe(timeName('2026-11-15T12:00:00.000Z'));
    expect(snippet.made).toBe('2026-11-15T12:00:00.000Z');
    expect(snippet.about).toEqual({ way: 'selection' });
    expect(snippet.first).toBe('The owl was hers.\nSee more.');
    const doc = docOf(nb, id);
    expect(doc.childCount).toBe(2);
    expect(doc.textContent).toBe('The owl was hers.See more.');
    // No word is marked as taken, and no passage is made.
    expect(marksOf(nb, id).has('taken')).toBe(false);
    expect(nb.passages.size).toBe(0);
    // Emphasis and links stay; a link is a whole address by its page.
    let link = '';
    let emphasis = '';
    doc.descendants((node) => {
      if (node.marks.some((m) => m.type.name === 'em')) emphasis = node.text!;
      const a = node.marks.find((m) => m.type.name === 'link');
      if (a) link = a.attrs.href;
    });
    expect(emphasis).toBe('owl');
    expect(link).toBe('https://example.org/more');
    expect(snippet.sources.length).toBe(1);
    expect(nb.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'web',
      url: 'https://example.org/owls/athena',
      title: 'The owl of Athena',
      read: '2026-11-15T12:00:00.000Z',
    });
    expect(nb.snippet(id)!.kind).toBe('text');
  });

  it('what the page says of itself is known of what was taken from it, an address only where it is one of the web', () => {
    const nb = treeKeptNowhere();
    const [selected, imaged] = snippetsOfInbox(nb, [
      item({
        text: 'The owl was hers.',
        meta: {
          author: 'A. Glaux;  B. Noctua',
          published: '2026-11-01',
          site: 'Owls',
          language: 'en',
          doi: '10.1234/owl.5',
          back: 'https://example.org/owls/athena#:~:text=The%20owl%20was%20hers.',
        },
      }),
      item({
        id: 'image',
        kind: 'image',
        image: picture,
        alt: 'An owl',
        meta: {
          site: 'Owls',
          image: 'javascript:alert(1)',
          caption: ' The little owl,\n on a coin ',
        },
      }),
    ]);
    expect(nb.snippet(selected)!.about).toEqual({
      way: 'selection',
      page: {
        author: 'A. Glaux; B. Noctua',
        published: '2026-11-01',
        site: 'Owls',
        language: 'en',
        doi: '10.1234/owl.5',
        back: 'https://example.org/owls/athena#:~:text=The%20owl%20was%20hers.',
      },
    });
    const image = nb.snippet(imaged)!;
    expect(image.about.page).toEqual({ site: 'Owls' });
    expect(image.about.caption).toBe('The little owl, on a coin');
    expect(image.image?.alt).toBe('An owl');
  });

  it('an image keeps its own address, what it says it shows and its caption', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({
        kind: 'image',
        image: picture,
        alt: 'An owl',
        meta: { image: 'https://example.org/i/owl.jpg', caption: 'The little owl' },
      }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.image?.alt).toBe('An owl');
    expect(snippet.about).toMatchObject({
      way: 'image',
      page: { image: 'https://example.org/i/owl.jpg' },
      caption: 'The little owl',
    });
  });

  it('a part of the screen is an image snippet named by its time, cut from the screen, with no source', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({
        kind: 'screen',
        url: '',
        title: '',
        image: picture,
        when: '2026-12-01T09:30:00.000Z',
      }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('image');
    expect(snippet.image?.hash).toBe(PNG);
    expect(snippet.sources).toEqual([]);
    expect(nb.sources.size).toBe(0);
    expect(snippet.about).toEqual({ way: 'screen' });
    expect(snippet.made).toBe('2026-12-01T09:30:00.000Z');
    expect(snippet.name).toBe(timeName('2026-12-01T09:30:00.000Z'));
    // One that came without its picture leaves nothing.
    expect(snippetsOfInbox(nb, [item({ kind: 'screen', url: '', image: null })])).toEqual([]);
  });

  it('a part of the screen keeps the windows that showed in it, and its cuts again lie in a stack named by the window in front', () => {
    const nb = treeKeptNowhere();
    const cut = (id: string, windows: { program?: string; title?: string }[]) =>
      item({ id, kind: 'screen', url: '', title: '', image: picture, series: 'marked-1', windows });
    const [first] = snippetsOfInbox(nb, [
      cut('one', [{ program: 'okular', title: 'Iliad.pdf – Okular' }, { program: 'XTerm' }, {}]),
    ]);
    expect(nb.snippet(first)!.about).toEqual({
      way: 'screen',
      windows: [{ program: 'okular', title: 'Iliad.pdf – Okular' }, { program: 'XTerm' }],
    });
    const [stack] = snippetsOfInbox(nb, [
      cut('two', [{ program: 'okular', title: 'Iliad.pdf – Okular' }]),
    ]);
    expect(nb.stacks.get(stack)!.name).toBe('Iliad.pdf – Okular');
    expect(nb.stacks.get(stack)!.snippets).toEqual([first, 'two']);
    // Where no window is said (Wayland), the stack is named by its time.
    const [, unnamed] = snippetsOfInbox(
      nb,
      [cut('three', []), cut('four', [])].map((c) => ({ ...c, series: 'marked-2' })),
    );
    const named = nb.stacks.get(unnamed)!;
    expect(named.name.startsWith(timeName(named.made))).toBe(true);
    expect(nb.snippet('three')!.about).toEqual({ way: 'screen' });
  });

  it('the cuts of one marked area lie in one stack named by the page, made at the second and added to after', () => {
    const nb = treeKeptNowhere();
    const cut = (id: string, series: string, when: string) =>
      item({
        id,
        kind: 'region',
        title: 'A book of owls',
        image: picture,
        series,
        when,
      });
    // A cut made once lies alone.
    const [first] = snippetsOfInbox(nb, [cut('one', 'area-1', '2026-11-15T12:00:00.000Z')]);
    expect(nb.snippet(first)!.in).toBeNull();
    expect(nb.stacks.size).toBe(0);
    nb.place([{ id: first, at: { x: 40, y: 60 } }]);
    // The second and the third, taken in at once, make the stack where the first lay.
    const made = madeOfInbox(nb, [
      cut('two', 'area-1', '2026-11-15T12:01:00.000Z'),
      cut('three', 'area-1', '2026-11-15T12:02:00.000Z'),
    ]);
    expect(nb.stacks.size).toBe(1);
    const stack = [...nb.stacks.values()][0];
    expect(made.map((m) => m.snippet)).toEqual([stack.id, stack.id]);
    expect(stack.name).toBe('A book of owls');
    expect(stack.at).toEqual({ x: 40, y: 60 });
    expect(stack.snippets.length).toBe(3);
    expect(stack.snippets[0]).toBe(first);
    expect(stack.snippets.map((s) => nb.snippet(s)!.made)).toEqual([
      '2026-11-15T12:00:00.000Z',
      '2026-11-15T12:01:00.000Z',
      '2026-11-15T12:02:00.000Z',
    ]);
    // A later cut goes to its end; another area begins anew, alone.
    const [later, other] = snippetsOfInbox(nb, [
      cut('four', 'area-1', '2026-11-15T12:03:00.000Z'),
      cut('five', 'area-2', '2026-11-15T12:04:00.000Z'),
    ]);
    expect(later).toBe(stack.id);
    const now = nb.stacks.get(stack.id)!;
    expect(now.snippets.length).toBe(4);
    expect(nb.snippet(now.snippets[3])!.made).toBe('2026-11-15T12:03:00.000Z');
    expect(nb.snippet(other)!.in).toBeNull();
  });

  it('a stack of a series taken apart is not gathered again: a later cut begins anew', () => {
    const nb = treeKeptNowhere();
    const cut = (id: string) =>
      item({ id, kind: 'region', title: 'Plates', image: picture, series: 'area-1' });
    const [, stack] = snippetsOfInbox(nb, [cut('one'), cut('two')]);
    expect(nb.stacks.has(stack)).toBe(true);
    nb.takeApart(stack);
    const [third] = snippetsOfInbox(nb, [cut('three')]);
    expect(nb.stacks.size).toBe(0);
    expect(nb.snippet(third)!.in).toBeNull();
    // An image of a page has no series, whatever it is said to have.
    const [image] = snippetsOfInbox(nb, [
      item({ kind: 'image', image: picture, series: 'area-1' }),
    ]);
    expect(nb.snippet(image)!.in).toBeNull();
  });

  it('a page whole is a stack named by its title of its texts and images in their order', () => {
    const nb = treeKeptNowhere();
    const part = (over: Partial<InboxPart>): InboxPart => ({
      kind: 'text',
      name: '',
      text: '',
      html: '',
      alt: '',
      caption: '',
      src: '',
      image: null,
      ...over,
    });
    const [stackId] = snippetsOfInbox(nb, [
      item({
        kind: 'page',
        title: 'Owls in Greek coins',
        text: 'Whole words.',
        meta: { author: 'A. Glaux' },
        parts: [
          part({ text: 'Struck in Athens.', html: '<p>Struck in <em>Athens</em>.</p>' }),
          part({
            kind: 'image',
            name: 'tetradrachm.jpg',
            alt: 'A coin',
            caption: 'A tetradrachm',
            src: 'https://example.org/i/tetradrachm.jpg',
            image: picture,
          }),
          // An image whose picture did not come, and a text of no words, are left out.
          part({ kind: 'image', name: 'gone.jpg' }),
          part({ text: ' \n ' }),
          // A heading that another follows at once: an element with no text.
          part({ name: 'History' }),
          part({ name: 'Later', text: 'For centuries.\nAnd more.' }),
        ],
      }),
    ]);
    const stack = nb.stacks.get(stackId)!;
    expect(stack.name).toBe('Owls in Greek coins');
    expect(stack.snippets.length).toBe(4);
    const [first, image, history, last] = stack.snippets.map((s) => nb.snippet(s)!);
    expect(first.kind).toBe('text');
    expect(first.name).toBe(timeName('2026-11-15T12:00:00.000Z'));
    expect(first.first).toBe('Struck in Athens.');
    expect(marksOf(nb, first.id).has('em')).toBe(true);
    expect(first.about).toEqual({ way: 'page', page: { author: 'A. Glaux' } });
    expect(image.kind).toBe('image');
    expect(image.name).toBe('tetradrachm.jpg');
    expect(image.image?.alt).toBe('A coin');
    expect(image.about).toMatchObject({
      way: 'page',
      page: { author: 'A. Glaux', image: 'https://example.org/i/tetradrachm.jpg' },
      caption: 'A tetradrachm',
    });
    expect(history.name).toBe('History');
    expect(docOf(nb, history.id).textContent).toBe('');
    expect(last.name).toBe('Later');
    expect(docOf(nb, last.id).childCount).toBe(2);
    // Each has the page as its source, the one source of the page.
    const sources = new Set([first, image, last].flatMap((s) => s.sources));
    expect(sources.size).toBe(1);
    expect(nb.sources.get([...sources][0]!)).toMatchObject({
      sort: 'web',
      title: 'Owls in Greek coins',
    });
  });

  it('a page whole of one part is a snippet alone, named by the page, and of none its text as before', () => {
    const nb = treeKeptNowhere();
    const one: InboxPart = {
      kind: 'text',
      name: 'Owls',
      text: 'They hunt at night.',
      html: '',
      alt: '',
      caption: '',
      src: '',
      image: null,
    };
    const [alone, plain] = snippetsOfInbox(nb, [
      item({ kind: 'page', title: 'Night', parts: [one] }),
      item({
        id: 'two',
        kind: 'page',
        title: 'Day',
        text: 'They sleep by day.',
        parts: [{ ...one, kind: 'image', text: '' }],
      }),
    ]);
    expect(nb.stacks.size).toBe(0);
    expect(nb.snippet(alone)!.name).toBe('Night');
    expect(nb.snippet(plain)!.name).toBe('Day');
    expect(nb.snippet(plain)!.first).toBe('They sleep by day.');
  });

  it('a page is a text snippet of its text, named by its title', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({
        kind: 'page',
        html: '<div id="readability-page-1"><h2>Owls</h2><ul><li>Little</li><li>Eagle</li></ul><blockquote><p>Wise.</p></blockquote></div>',
        text: 'Owls\nLittle\nEagle\nWise.',
      }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.name).toBe('The owl of Athena');
    expect(snippet.about.way).toBe('page');
    const doc = docOf(nb, id);
    expect(doc.content.content.map((p) => [p.attrs.kind, p.textContent])).toEqual([
      ['text', 'Owls'],
      ['item', 'Little'],
      ['item', 'Eagle'],
      ['quote', 'Wise.'],
    ]);
    expect(snippet.first).toBe('Owls\nLittle\nEagle\nWise.');
    expect(snippet.sources.length).toBe(1);
  });

  it('where there is no HTML, the lines of the text are the paragraphs, and its first reading', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [item({ kind: 'page', text: ' First line \n\nSecond ' })]);
    expect(docOf(nb, id).content.content.map((p) => p.textContent)).toEqual([
      'First line',
      'Second',
    ]);
    expect(nb.snippet(id)!.first).toBe('First line\nSecond');
  });

  it('HTML that holds no words gives way to the text', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({ html: '<script>x()</script><img src="a.png">', text: 'words' }),
    ]);
    expect(docOf(nb, id).textContent).toBe('words');
  });

  it('an image is an image snippet, held with the page as its source, with what it says it shows', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({
        kind: 'image',
        alt: 'A little owl',
        image: { ...picture, pixels: { width: 320, height: 200 } },
      }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('image');
    expect(snippet.image).toEqual({
      hash: PNG,
      extension: 'png',
      name: 'owl.png',
      alt: 'A little owl',
    });
    expect(nb.snippet(id)!.kind).toBe('image');
    const source = nb.files.get(PNG)!.source!;
    expect(nb.sources.get(source)).toMatchObject({
      sort: 'web',
      url: 'https://example.org/owls/athena',
    });
    expect(snippet.sources).toEqual([source]);
    expect(snippet.name).toBe(timeName('2026-11-15T12:00:00.000Z'));
    expect(snippet.about).toEqual({ way: 'image', pixels: { width: 320, height: 200 } });
    expect(snippet.first).toBe(null);
    // What the plugin hands over has not been looked at.
    expect(snippet.seen).toBe(false);
  });

  it('a part of a page is an image snippet cut as an area, and an image that did not come makes none', () => {
    const nb = treeKeptNowhere();
    const ids = snippetsOfInbox(nb, [
      item({ kind: 'region', image: picture }),
      item({ kind: 'image', image: null }),
    ]);
    expect(ids.length).toBe(1);
    expect(nb.snippet(ids[0])!.kind).toBe('image');
    expect(nb.snippet(ids[0])!.about.way).toBe('area');
  });

  it('things from one page share its source; all of them are one step of undo, the last on top', () => {
    const nb = treeKeptNowhere();
    const ids = snippetsOfInbox(nb, [
      item({ text: 'one', when: '2026-11-15T12:00:00.000Z' }),
      item({ text: 'two', when: '2026-11-15T12:00:01.000Z' }),
      item({ kind: 'region', image: picture, when: 'never' }),
    ]);
    expect(ids.length).toBe(3);
    expect(nb.sources.size).toBe(1);
    expect(nb.list.map((n) => n.id)).toEqual([ids[2], ids[1], ids[0]]);
    nb.undo();
    expect(nb.list).toEqual([]);
    expect(nb.sources.size).toBe(0);
  });

  it('two things of one second are told apart by a number after the time', () => {
    const nb = treeKeptNowhere();
    const ids = snippetsOfInbox(nb, [
      item({ text: 'one', when: '2026-11-15T12:00:00.100Z' }),
      item({ text: 'two', when: '2026-11-15T12:00:00.200Z' }),
    ]);
    const name = timeName('2026-11-15T12:00:00.000Z');
    expect(ids.map((id) => nb.snippet(id)!.name)).toEqual([name, `${name} 2`]);
  });
});

describe('where what arrives lies', () => {
  it('in the first box, and in the box that receives once one is made that', () => {
    const nb = treeKeptNowhere();
    const [first] = snippetsOfInbox(nb, [item({ text: 'one' })]);
    expect(nb.snippet(first)!.box).toBe(nb.boxes[0].id);
    const box = nb.addBox('From outside');
    nb.receiveIn(box);
    const ids = snippetsOfInbox(nb, [
      item({ text: 'two' }),
      item({ kind: 'page', text: 'three' }),
      item({ kind: 'region', image: picture }),
      item({ kind: 'note', url: '', title: '', text: 'four' }),
    ]);
    expect(ids.map((id) => nb.snippet(id)!.box)).toEqual([box, box, box, box]);
    // Not yet put anywhere on the surface of the box.
    expect(ids.map((id) => nb.snippet(id)!.at)).toEqual([null, null, null, null]);
    // The box deleted, the first receives again.
    nb.deleteBox(box);
    const [last] = snippetsOfInbox(nb, [item({ text: 'five' })]);
    expect(nb.snippet(last)!.box).toBe(nb.boxes[0].id);
  });
});

describe('a snippet written in a window of its own', () => {
  const PDF = 'f'.repeat(64);
  const letter: NotebookFile = {
    file: { ...view(PDF, 'letter.pdf'), kind: 'pdf' },
    shown: null,
    time: null,
    taken: null,
    place: null,
  };
  const paragraph = (kind: string, text: string, marks: unknown[] = []) => ({
    type: 'paragraph',
    attrs: { kind },
    content: [{ type: 'text', text, marks }],
  });
  /** Each kind of list and a bold word, as the window hands it over. */
  const words = [
    paragraph('item', 'A point'),
    paragraph('numbered', 'A counted point'),
    paragraph('todo', 'A point to tick'),
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'A ' },
        { type: 'text', text: 'bold', marks: [{ type: 'strong' }] },
        { type: 'text', text: ' word' },
      ],
    },
  ];
  const owl = { type: 'figure', attrs: { file: PNG, extension: 'png', name: 'owl.png' } };
  const pdf = { type: 'file', attrs: { hash: PDF, name: 'letter.pdf', extension: 'pdf' } };
  const snippet = (over: Partial<InboxItem> = {}) =>
    item({
      kind: 'note',
      url: '',
      title: '',
      text: 'A point\nA counted point\nA point to tick\nA bold word',
      doc: { type: 'doc', content: words },
      files: [],
      ...over,
    });

  it('of words alone is a text snippet named by its time, with no source and no first reading, its text as it was written', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [snippet()]);
    const made = nb.snippet(id)!;
    expect(made.kind).toBe('text');
    expect(made.name).toBe(timeName('2026-11-15T12:00:00.000Z'));
    expect(made.sources).toEqual([]);
    expect(made.first).toBe(null);
    expect(made.about).toEqual({ way: 'window' });
    expect(nb.sources.size).toBe(0);
    expect(nb.passages.size).toBe(0);
    expect(nb.stacks.size).toBe(0);
    const doc = docOf(nb, id);
    expect(doc.content.content.map((n) => [n.type.name, n.attrs.kind ?? null])).toEqual([
      ['paragraph', 'item'],
      ['paragraph', 'numbered'],
      ['paragraph', 'todo'],
      ['paragraph', 'text'],
    ]);
    let bold = '';
    doc.descendants((n) => {
      if (n.marks.some((m) => m.type.name === 'strong')) bold = n.text!;
    });
    expect(bold).toBe('bold');
  });

  it('with pictures is a stack named by its time, of its texts and its pictures in their order, each named after it', () => {
    const nb = treeKeptNowhere();
    const SECOND = 'c'.repeat(64);
    const another: NotebookFile = {
      ...picture,
      file: view(SECOND, 'plate.png'),
      shown: view(SECOND, 'plate.png'),
      pixels: { width: 30, height: 20 },
    };
    const plate = { type: 'figure', attrs: { file: SECOND, extension: 'png', name: 'plate.png' } };
    const doc = {
      type: 'doc',
      content: [
        words[0],
        owl,
        words[1],
        words[2],
        {
          type: 'row',
          content: [
            plate,
            {
              type: 'paragraph',
              attrs: { kind: 'caption' },
              content: [{ type: 'text', text: 'A plate' }],
            },
          ],
        },
      ],
    };
    const [id] = snippetsOfInbox(nb, [snippet({ doc, files: [picture, another] })]);
    const stack = nb.stacks.get(id)!;
    const name = timeName('2026-11-15T12:00:00.000Z');
    expect(stack.name).toBe(name);
    expect(stack.box).toBe(nb.receiving);
    expect(stack.at).toBe(null);
    expect(stack.snippets.length).toBe(4);
    const parts = stack.snippets.map((s) => nb.snippet(s)!);
    expect(parts.map((p) => p.kind)).toEqual(['text', 'image', 'text', 'image']);
    expect(parts.map((p) => p.name)).toEqual([`${name} 2`, `${name} 3`, `${name} 4`, `${name} 5`]);
    expect(docOf(nb, parts[0].id).textContent).toBe('A point');
    expect(docOf(nb, parts[2].id).content.content.map((n) => n.textContent)).toEqual([
      'A counted point',
      'A point to tick',
    ]);
    expect(parts[1].image).toMatchObject({ hash: PNG, name: 'owl.png' });
    expect(parts[3].image).toMatchObject({ hash: SECOND, name: 'plate.png' });
    expect(parts[3].about).toEqual({
      way: 'window',
      pixels: { width: 30, height: 20 },
      caption: 'A plate',
    });
    expect(parts.every((p) => p.sources.length === 0 && p.in === id && p.seen === false)).toBe(
      true,
    );
    // The pictures are held, with no source.
    expect(nb.files.get(PNG)!.source ?? null).toBe(null);
    expect(nb.files.get(SECOND)).toBeTruthy();
  });

  it('named in the window, is a snippet of that name, or a stack of it with its parts named by their time', () => {
    const nb = treeKeptNowhere();
    const [alone] = snippetsOfInbox(nb, [snippet({ title: 'A walk by the sea' })]);
    expect(nb.snippet(alone)!.name).toBe('A walk by the sea');
    const doc = { type: 'doc', content: [words[0], owl] };
    const [id] = snippetsOfInbox(nb, [
      snippet({ id: 'named-stack', title: 'Plates', doc, files: [picture] }),
    ]);
    const stack = nb.stacks.get(id)!;
    expect(stack.name).toBe('Plates');
    const name = timeName('2026-11-15T12:00:00.000Z');
    expect(stack.snippets.map((s) => nb.snippet(s)!.name)).toEqual([name, `${name} 2`]);
    // A picture alone takes the name too.
    const [image] = snippetsOfInbox(nb, [
      snippet({
        id: 'named-image',
        title: 'An owl',
        doc: { type: 'doc', content: [owl] },
        text: '',
        files: [picture],
      }),
    ]);
    expect(nb.snippet(image)!.name).toBe('An owl');
  });

  it('of one picture alone is an image snippet, and a file that is neither goes to Files', () => {
    const nb = treeKeptNowhere();
    const others = vi.fn();
    const [id] = snippetsOfInbox(
      nb,
      [snippet({ doc: { type: 'doc', content: [owl, pdf] }, text: '', files: [picture, letter] })],
      others,
    );
    expect(nb.snippet(id)!.kind).toBe('image');
    expect(nb.stacks.size).toBe(0);
    expect(nb.files.get(PDF)).toBeUndefined();
    expect(others).toHaveBeenCalledWith([{ hash: PDF, name: 'letter.pdf', origin: 'letter.pdf' }]);
  });

  it('a picture points to what a figure shows of it, where that is another file', () => {
    const SHOWN = '1'.repeat(64);
    const tiff: NotebookFile = {
      ...picture,
      file: view(PNG, 'scan.png'),
      shown: { ...view(SHOWN, 'scan-shown.jpg'), madeFrom: PNG },
    };
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      snippet({
        doc: { type: 'doc', content: [{ ...owl, attrs: { ...owl.attrs } }] },
        files: [tiff],
      }),
    ]);
    expect(nb.snippet(id)!.image).toMatchObject({
      hash: SHOWN,
      extension: 'jpg',
      name: 'scan-shown.jpg',
    });
    expect(nb.files.get(SHOWN)).toMatchObject({ madeFrom: PNG });
  });

  it('what was pasted with the words is of the snippet too, and what is no part of a text is left out', () => {
    const nb = treeKeptNowhere();
    const cell = (content: unknown) => ({ type: 'table_cell', content: [content] });
    const pasted = {
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Before ' },
            { type: 'citation', attrs: { items: [{ id: 'x' }] } },
            { type: 'citation', attrs: { items: 'no works' } },
            { type: 'footnote', content: [{ type: 'text', text: 'a note' }] },
            { type: 'math', attrs: { tex: 'x' } },
            { type: 'text', text: 'held', marks: [{ type: 'taken', attrs: { passage: 'p' } }] },
            {
              type: 'text',
              text: ' link',
              marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
            },
          ],
        },
        {
          type: 'tabular',
          content: [
            {
              type: 'table',
              content: [
                {
                  type: 'table_row',
                  content: [
                    cell({ type: 'paragraph', content: [{ type: 'text', text: 'Owl' }] }),
                    cell(owl),
                  ],
                },
              ],
            },
          ],
        },
        { type: 'equation', attrs: { tex: 'y' } },
        { type: 'file', attrs: { hash: 'a'.repeat(64), name: 'not taken in' } },
        { type: 'script', content: [{ type: 'text', text: 'no part of a text' }] },
      ],
    };
    const others = vi.fn();
    const [id] = snippetsOfInbox(
      nb,
      [snippet({ doc: pasted, text: 'Before held link', files: [picture] })],
      others,
    );
    const doc = docOf(nb, id);
    expect(doc.textContent).toBe('Before a noteheld linkOwl');
    const kept = json(nb, id);
    for (const there of ['"x"', 'footnote', 'math', 'equation', 'tabular', 'figure'])
      expect(kept).toContain(there);
    for (const gone of ['no works', '"taken"', 'javascript', '"type":"file"', 'script'])
      expect(kept).not.toContain(gone);
    // The image of the cell is held, so that it goes among the files with the document.
    expect(nb.files.has(PNG)).toBe(true);
    expect(others).not.toHaveBeenCalled();
  });

  it('a formula alone is a snippet', () => {
    const nb = treeKeptNowhere();
    const doc = { type: 'doc', content: [{ type: 'equation', attrs: { tex: 'a = b' } }] };
    expect(snippetsOfInbox(nb, [snippet({ doc, text: 'a = b', files: [] })])).toHaveLength(1);
  });

  it('a text that is no document falls back to its words, and then its pictures, a stack of them', () => {
    for (const doc of [null, 'words', { type: 'doc', content: 'no list' }, { type: 'table' }, []]) {
      const nb = treeKeptNowhere();
      const others = vi.fn();
      const [id] = snippetsOfInbox(
        nb,
        [snippet({ doc, text: ' First line \n\nSecond ', files: [picture, letter] })],
        others,
      );
      const stack = nb.stacks.get(id)!;
      const [text, image] = stack.snippets.map((s) => nb.snippet(s)!);
      expect(docOf(nb, text.id).content.content.map((n) => n.textContent)).toEqual([
        'First line',
        'Second',
      ]);
      expect(image.image).toMatchObject({ hash: PNG });
      expect(others).toHaveBeenCalledWith([expect.objectContaining({ hash: PDF })]);
    }
  });
});

describe('HTML that tries to do harm', () => {
  const harm = `
    <p onclick="steal()">Read <a href="javascript:steal()">this</a> and <a href=" JaVaScRiPt:steal()">that</a>
      <img src="x" onerror="steal()"> and <a href="data:text/html,<script>steal()</script>">more</a>.</p>
    <script>steal()</script><style>p { color: red }</style>
    <iframe src="https://evil.example/"></iframe>
    <svg onload="steal()"><text>drawn</text></svg>
    <p><span class="taken" data-passage="other">forged</span>
      <span data-found='{"id":"x","items":[{"id":"ref"}]}'>found</span>
      <span class="citation" data-items='[{"id":"ref"}]'>cited</span></p>
    <figure data-file="${'f'.repeat(64)}"><img src="y"><figcaption>Caption</figcaption></figure>
    <p data-kind="heading" style="color: red">Plain</p>`;

  it('nothing of it survives: no script, no handler, no link that runs, nothing forged', () => {
    const steal = vi.fn();
    (globalThis as { steal?: unknown }).steal = steal;
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [item({ html: harm })]);
    const doc = docOf(nb, id);
    const all = json(nb, id);
    expect(all).not.toMatch(/steal|javascript|script|onerror|onclick|onload|evil|data:text/i);
    expect(all).not.toContain('"other"');
    expect(all).not.toContain('"ref"');
    expect(all).not.toContain('f'.repeat(64));
    expect(all).not.toMatch(/"type":"(figure|citation|file|taken)"/);
    expect(all).not.toContain('found"');
    expect(doc.textContent).toContain('Read this and that and more.');
    expect(doc.textContent).toContain('forged');
    expect(doc.textContent).toContain('Caption');
    expect(doc.textContent).not.toContain('drawn');
    // Every paragraph is plain text: the kind the page gave is no kind of Glaukopis's.
    doc.forEach((p) => expect(p.attrs.kind).toBe('text'));
    expect(nb.snippet(id)!.first).not.toMatch(/steal|script/);
    expect(steal).not.toHaveBeenCalled();
    delete (globalThis as { steal?: unknown }).steal;
  });

  it('is read in a document of its own, never in the page', () => {
    const before = document.body.innerHTML;
    const clean = cleanHtml('<p>a<img src="x" onerror="steal()"></p>', 'https://example.org/');
    expect(clean.ownerDocument).not.toBe(document);
    expect(clean.innerHTML).toBe('<p>a</p>');
    expect(document.body.innerHTML).toBe(before);
  });

  it('keeps a link that may be followed, made whole, and no attribute but it', () => {
    const clean = cleanHtml(
      '<p class="x"><a href="../b" title="t" target="_blank">b</a> <a href="mailto:a@b.org">mail</a> <b style="font-weight: normal">c</b></p>',
      'https://example.org/a/page',
    );
    expect(clean.innerHTML).toBe(
      '<p><a href="https://example.org/b">b</a> <a href="mailto:a@b.org">mail</a> <b>c</b></p>',
    );
  });
});

describe('what is preformatted', () => {
  /** The paragraphs of a text, each with its lines, and the words of its marks. */
  const lines = (nb: Book, id: string) => {
    const out: string[] = [];
    docOf(nb, id).forEach((p) => {
      let words = '';
      p.forEach((n) => {
        words += n.isText ? `${n.marks.map((m) => `${m.type.name}:`).join('')}${n.text}` : '|';
      });
      out.push(words);
    });
    return out;
  };

  it('keeps its lines and their spaces, and is parted where a line is empty', () => {
    const nb = treeKeptNowhere();
    const html =
      '<h2>The Iliad</h2><pre>\nSing, goddess,\n  the <b>wrath\n of</b>  Achilles\n \n\n<a href="/2">And\nthen</a></pre><p>Two\nwords</p>';
    const [id] = snippetsOfInbox(nb, [item({ kind: 'page', html, text: 'The Iliad' })]);
    expect(lines(nb, id)).toEqual([
      'The Iliad',
      'Sing, goddess,|  the strong:wrath|strong: of  Achilles',
      'link:And|link:then',
      // A line that ends in the HTML alone is a space, as everywhere else.
      'Two words',
    ]);
    expect(nb.snippet(id)!.first).toContain('Sing, goddess,\n  the wrath\n of  Achilles\nAnd');
  });

  it('is so where a part of it was selected, which comes without what says it is preformatted', () => {
    const nb = treeKeptNowhere();
    const verse = 'Sing, goddess,\nthe wrath\n\nof Achilles';
    const [selected, prose, broken] = snippetsOfInbox(nb, [
      item({ html: verse, text: verse }),
      item({ html: 'one\ntwo', text: 'one two' }),
      item({ html: 'one\ntwo<br>three', text: 'one two\nthree' }),
    ]);
    expect(lines(nb, selected)).toEqual(['Sing, goddess,|the wrath', 'of Achilles']);
    expect(lines(nb, prose)).toEqual(['one two']);
    expect(lines(nb, broken)).toEqual(['one two|three']);
  });
});

describe('what another app handed over on a phone', () => {
  const PHOTO = 'a'.repeat(64);
  const PDF = 'b'.repeat(64);
  /** A photograph that says when and where it was taken, and no time of its own, as a thing shared gives it. */
  const photograph: NotebookFile = {
    file: view(PHOTO, 'IMG_0001.jpg'),
    shown: view(PHOTO, 'IMG_0001.jpg'),
    time: null,
    taken: '2026-11-15T14:03:22',
    place: { lat: 59.9, lon: 10.75 },
    camera: { make: 'Samsung', model: 'SM-S908B' },
    pixels: { width: 4000, height: 3000 },
    turned: 6,
  };
  const letter: NotebookFile = {
    file: { ...view(PDF, 'Letter.pdf'), kind: 'pdf' },
    shown: null,
    time: null,
    taken: null,
    place: null,
  };
  /** A thing shared: words and a subject, as the other app gave them, no address and no HTML of its own. */
  const shared = (over: Partial<InboxItem> = {}): InboxItem =>
    item({
      id: `1763280000000-${String(++things).padStart(8, '0')}`,
      kind: 'shared',
      url: '',
      title: '',
      when: '2026-11-23T08:00:00Z',
      text: '',
      ...over,
    });

  it('words are a text snippet with no source, named by the time, its first reading the words', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [shared({ text: 'First line\n\nSecond line\r\nThird' })]);
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('text');
    expect(snippet.name).toBe(timeName('2026-11-23T08:00:00Z'));
    expect(snippet.made).toBe('2026-11-23T08:00:00.000Z');
    expect(snippet.seen).toBe(false);
    expect(snippet.about).toEqual({ way: 'shared' });
    expect(docOf(nb, id).content.content.map((p) => p.textContent)).toEqual([
      'First line',
      'Second line',
      'Third',
    ]);
    expect(snippet.first).toBe('First line\nSecond line\nThird');
    expect(snippet.sources).toEqual([]);
    expect(nb.sources.size).toBe(0);
    expect(nb.passages.size).toBe(0);
    expect(snippet.box).toBe(nb.receiving);
  });

  it('a subject does not name the snippet and is nowhere in it, however it reads', () => {
    for (const subject of [
      'Including link: ',
      'A name the app gave rightly',
      'The owl of Athena',
    ]) {
      const nb = treeKeptNowhere();
      const [id] = snippetsOfInbox(nb, [shared({ text: 'Some words', title: subject })]);
      expect(nb.snippet(id)!.name).toBe(timeName('2026-11-23T08:00:00Z'));
      expect(json(nb, id)).not.toContain(subject.trim());
      expect(JSON.stringify([...nb.sources.values()])).not.toContain(subject.trim());
    }
  });

  it('words within straight quotation marks keep them, as Chrome hands a selection over', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [shared({ text: '"select"', title: 'Including link: ' })]);
    expect(docOf(nb, id).textContent).toBe('"select"');
    expect(nb.snippet(id)!.first).toBe('"select"');
  });

  it('an address alone is a text snippet whose text is the address and whose source is the page, named by the subject', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      shared({ text: 'https://example.org/owls/athena', title: 'The owl of Athena' }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.name).toBe('The owl of Athena');
    expect(docOf(nb, id).textContent).toBe('https://example.org/owls/athena');
    expect(snippet.sources.length).toBe(1);
    expect(nb.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'web',
      url: 'https://example.org/owls/athena',
      title: 'The owl of Athena',
      read: '2026-11-23T08:00:00.000Z',
    });
    expect(snippet.first).toBe('https://example.org/owls/athena');
    // The address as it was handed over, with the white space at its ends gone.
    const [padded] = snippetsOfInbox(nb, [shared({ text: ' https://example.org/b\n', title: '' })]);
    expect(docOf(nb, padded).textContent).toBe('https://example.org/b');
  });

  it('an address alone with no subject is named by the time, and its source has no title', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [shared({ text: 'https://example.org/owls', title: '  ' })]);
    const snippet = nb.snippet(id)!;
    expect(snippet.name).toBe(timeName('2026-11-23T08:00:00Z'));
    expect(nb.sources.get(snippet.sources[0]!)).toMatchObject({
      sort: 'web',
      url: 'https://example.org/owls',
      title: '',
    });
  });

  it('two things of one address in one taking share their source', () => {
    const nb = treeKeptNowhere();
    const ids = snippetsOfInbox(nb, [
      shared({ id: 'one', text: 'https://example.org/owls', title: 'Owls' }),
      shared({ id: 'two', text: 'https://example.org/owls', title: 'Owls again' }),
    ]);
    expect(ids.length).toBe(2);
    expect(nb.sources.size).toBe(1);
    expect(nb.snippet(ids[0])!.sources).toEqual(nb.snippet(ids[1])!.sources);
  });

  it('an address with other words is words, and so is anything that is not a web address', () => {
    for (const text of [
      'See https://example.org/owls',
      'https://example.org/owls and more',
      'https://example.org/owls\nhttps://example.org/more',
      'mailto:someone@example.org',
      'ftp://example.org/file',
      'javascript:alert(1)',
      'example.org/owls',
    ]) {
      const nb = treeKeptNowhere();
      const [id] = snippetsOfInbox(nb, [shared({ text, title: 'A subject' })]);
      expect(nb.snippet(id)!.name, text).not.toBe('A subject');
      expect(nb.snippet(id)!.sources, text).toEqual([]);
      expect(nb.sources.size, text).toBe(0);
    }
  });

  it('an address with a file beside it is words, and the file goes to Files', () => {
    const nb = treeKeptNowhere();
    const others = vi.fn();
    const [id] = snippetsOfInbox(
      nb,
      [shared({ text: 'https://example.org/owls', title: 'The owl of Athena', files: [letter] })],
      others,
    );
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('text');
    expect(snippet.sources).toEqual([]);
    expect(docOf(nb, id).textContent).toBe('https://example.org/owls');
    expect(json(nb, id)).not.toContain('"file"');
    expect(nb.files.get(PDF)).toBeUndefined();
    expect(others).toHaveBeenCalledWith([{ hash: PDF, name: 'Letter.pdf', origin: 'Letter.pdf' }]);
  });

  it('a picture alone is an image snippet with itself as its source, named and timed by when it was taken, with what the photograph says of itself', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      shared({ title: 'Photo from the app', files: [photograph] }),
    ]);
    const snippet = nb.snippet(id)!;
    expect(snippet.kind).toBe('image');
    expect(snippet.image).toMatchObject({ hash: PHOTO, name: 'IMG_0001.jpg', extension: 'jpg' });
    expect(snippet.made).toBe(new Date('2026-11-15T14:03:22').toISOString());
    expect(snippet.name).toBe(timeName('2026-11-15T14:03:22'));
    expect(snippet.about).toEqual({
      way: 'shared',
      camera: { make: 'Samsung', model: 'SM-S908B' },
      pixels: { width: 4000, height: 3000 },
      turned: 6,
    });
    const source = nb.sources.get(snippet.sources[0]!)!;
    expect(source).toMatchObject({
      sort: 'file',
      name: 'IMG_0001.jpg',
      taken: '2026-11-15T14:03:22',
      place: { lat: 59.9, lon: 10.75 },
    });
    expect(source).not.toHaveProperty('time');
    expect(nb.files.get(PHOTO)!.source).toBe(source.id);
    expect(JSON.stringify(snippet)).not.toContain('Photo from the app');
  });

  it('words and pictures are a stack named by the time, the words first, and a file that is neither goes to Files', () => {
    const nb = treeKeptNowhere();
    const SECOND = 'c'.repeat(64);
    const another: NotebookFile = {
      ...photograph,
      file: view(SECOND, 'IMG_0002.jpg'),
      shown: view(SECOND, 'IMG_0002.jpg'),
    };
    const others = vi.fn();
    const [id] = snippetsOfInbox(
      nb,
      [
        shared({
          text: 'These two',
          title: 'Including link: ',
          files: [photograph, letter, another],
        }),
      ],
      others,
    );
    const stack = nb.stacks.get(id)!;
    const name = timeName('2026-11-23T08:00:00Z');
    expect(stack.name).toBe(name);
    const parts = stack.snippets.map((s) => nb.snippet(s)!);
    expect(parts.map((p) => p.kind)).toEqual(['text', 'image', 'image']);
    expect(parts[0].name).toBe(`${name} 2`);
    expect(docOf(nb, parts[0].id).textContent).toBe('These two');
    expect(parts[0].sources).toEqual([]);
    expect(parts[1].image!.hash).toBe(PHOTO);
    expect(parts[2].image!.hash).toBe(SECOND);
    // Each picture with a source of its own.
    expect(parts[1].sources[0]).not.toBe(parts[2].sources[0]);
    expect(others).toHaveBeenCalledWith([expect.objectContaining({ hash: PDF })]);
  });

  it('a picture whose figure shows another file is that file, held with the same source', () => {
    const SHOWN = '1'.repeat(64);
    const tiff: NotebookFile = {
      ...photograph,
      file: view(PHOTO, 'scan.tiff'),
      shown: { ...view(SHOWN, 'scan.png'), madeFrom: PHOTO },
    };
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [shared({ files: [tiff] })]);
    expect(nb.snippet(id)!.image).toMatchObject({ hash: SHOWN, name: 'scan.png' });
    expect(nb.files.get(SHOWN)).toMatchObject({ madeFrom: PHOTO });
    expect(nb.files.get(PHOTO)!.source).toBe(nb.files.get(SHOWN)!.source);
  });

  it('the HTML and the document a thing says are not read', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      shared({
        text: 'plain words',
        html: '<p onclick="steal()">Read <a href="https://evil.example/">this</a></p><script>steal()</script>',
        doc: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'from the document' }] }],
        },
      }),
    ]);
    expect(docOf(nb, id).textContent).toBe('plain words');
    expect(json(nb, id)).not.toMatch(/evil|steal|document|link/i);
  });

  it('a thing with no words and no file makes nothing, a subject alone among them, and a file alone only goes to Files', () => {
    const nb = treeKeptNowhere();
    const others = vi.fn();
    const ids = snippetsOfInbox(
      nb,
      [
        shared({}),
        shared({ text: '  \n\t ' }),
        shared({ title: 'A subject alone' }),
        shared({ files: [letter] }),
        shared({ text: 'but this has words' }),
      ],
      others,
    );
    expect(ids.length).toBe(1);
    expect(nb.list.length).toBe(1);
    expect(docOf(nb, ids[0]).textContent).toBe('but this has words');
    expect(others).toHaveBeenCalledTimes(1);
  });

  it('is a snippet for each thing, in the box that receives, all in one step of undo', () => {
    const nb = treeKeptNowhere();
    const box = nb.addBox('From outside');
    nb.receiveIn(box);
    const ids = snippetsOfInbox(nb, [
      shared({ text: 'one' }),
      shared({ files: [photograph] }),
      shared({ text: 'https://example.org/owls', title: 'Owls' }),
    ]);
    expect(ids.map((id) => nb.snippet(id)!.box)).toEqual([box, box, box]);
    expect(ids.map((id) => nb.snippet(id)!.at)).toEqual([null, null, null]);
    nb.undo();
    expect(nb.list).toEqual([]);
    expect(nb.sources.size).toBe(0);
  });
});

describe('what is known of what came in', () => {
  it('says the device and the writer where they are known, never the email', async () => {
    const { settings } = await import('$lib/state/settings.svelte');
    settings.value.firstName = 'Pallas';
    settings.value.lastName = 'Athena';
    settings.value.contactEmail = 'pallas@example.org';
    try {
      const nb = treeKeptNowhere();
      const [id] = snippetsOfInbox(nb, [item({ text: 'one' })]);
      expect(nb.snippet(id)!.about).toEqual({ way: 'selection', writer: 'Pallas Athena' });
      expect(JSON.stringify(nb.project.yNodes.get(id)!.toJSON())).not.toContain('example.org');
    } finally {
      settings.value.firstName = '';
      settings.value.lastName = '';
      settings.value.contactEmail = '';
    }
  });
});

describe('the address words are, where they are one and nothing else', () => {
  it('is the address with the white space at its ends taken away', () => {
    expect(addressAlone('https://example.org/a')).toBe('https://example.org/a');
    expect(addressAlone('  http://example.org/a?b=c#d \n')).toBe('http://example.org/a?b=c#d');
    expect(addressAlone('https://example.org')).toBe('https://example.org');
  });

  it('is none for anything that is not a web address, or that holds more', () => {
    for (const text of [
      '',
      '   ',
      'example.org',
      'https://',
      'see https://example.org',
      'https://example.org and more',
      'https://example.org/a b',
      'https://example.org\nhttps://example.org/b',
      'https://example.org/ more',
      'ftp://example.org/x',
      'mailto:someone@example.org',
      'javascript:alert(1)',
      'data:text/html,<b>x</b>',
      'doi:10.1000/182',
    ])
      expect(addressAlone(text), JSON.stringify(text)).toBe(null);
  });
});

describe('the snippets made of the inbox, each with its thing', () => {
  it('are given in the order of the things, one for each thing that became a snippet, of every kind', () => {
    const nb = treeKeptNowhere();
    const made = madeOfInbox(nb, [
      item({ id: 'a', kind: 'selection', text: 'one' }),
      item({ id: 'b', kind: 'page', text: 'two' }),
      item({ id: 'c', kind: 'image', image: null }),
      item({ id: 'd', kind: 'region', image: picture }),
      item({ id: 'e', kind: 'note', url: '', title: '', text: 'five', doc: null }),
      item({ id: 'f', kind: 'shared', url: '', title: '', text: 'six' }),
      item({ id: 'g', kind: 'shared', url: '', title: 'nothing', text: '' }),
      item({ id: 'h', kind: 'image', image: picture }),
    ]);
    expect(made.map((m) => m.thing)).toEqual(['a', 'b', 'd', 'e', 'f', 'h']);
    expect(new Set(made.map((m) => m.snippet)).size).toBe(6);
    expect(made.every((m) => nb.snippet(m.snippet))).toBe(true);
    expect(docOf(nb, made[0].snippet).textContent).toBe('one');
    expect(nb.snippet(made[1].snippet)!.name).toBe('The owl of Athena');
    expect(docOf(nb, made[4].snippet).textContent).toBe('six');
    expect(nb.list.length).toBe(6);
  });

  it('are none where there is nothing, and snippetsOfInbox gives the snippets of them', () => {
    const nb = treeKeptNowhere();
    expect(madeOfInbox(nb, [])).toEqual([]);
    const things = [item({ id: 'x', text: 'one' }), item({ id: 'y', text: 'two' })];
    const made = madeOfInbox(nb, things);
    expect(made.map((m) => m.thing)).toEqual(['x', 'y']);
    expect(snippetsOfInbox(treeKeptNowhere(), things).length).toBe(made.length);
  });
});

describe('a thing taken in on two computers', () => {
  it('is the same elements on both, by ids made of its own', () => {
    const one = treeKeptNowhere();
    const two = treeKeptNowhere();
    const page = item({ id: '1764400000000-abcdef12', kind: 'page', text: 'One.\nTwo.' });
    const [a] = snippetsOfInbox(one, [page]);
    const [b] = snippetsOfInbox(two, [page]);
    expect(a).toBe('1764400000000-abcdef12');
    expect(b).toBe(a);
    const shared = item({
      id: '1764400000001-abcdef12',
      kind: 'shared',
      text: 'Words',
      files: [
        picture,
        { ...picture, file: view('f'.repeat(64), 'b.png'), shown: view('f'.repeat(64), 'b.png') },
      ],
    });
    snippetsOfInbox(one, [shared]);
    snippetsOfInbox(two, [shared]);
    const ids = (nb: typeof one) =>
      [...nb.project.yNodes.keys()].filter((id) => id.startsWith('1764400000001')).sort();
    expect(ids(one)).toEqual([
      '1764400000001-abcdef12',
      '1764400000001-abcdef12-1',
      '1764400000001-abcdef12-2',
      '1764400000001-abcdef12-3',
    ]);
    expect(ids(two)).toEqual(ids(one));
  });

  it('is not made again where it came from the other computer first', () => {
    const nb = treeKeptNowhere();
    const thing = item({ id: '1764400000002-abcdef12', kind: 'selection', text: 'Once' });
    snippetsOfInbox(nb, [thing]);
    const count = nb.list.length;
    expect(snippetsOfInbox(nb, [thing])).toEqual(['1764400000002-abcdef12']);
    expect(nb.list.length).toBe(count);
  });
});

describe('a thing collected on another device', () => {
  it('says that device and the app it was shared from on what it became, not this computer', () => {
    const nb = treeKeptNowhere();
    const [id] = snippetsOfInbox(nb, [
      item({
        kind: 'shared',
        url: '',
        text: 'From the street',
        device: 'The phone',
        app: 'Firefox',
      }),
    ]);
    expect(nb.snippet(id)!.about).toMatchObject({
      way: 'shared',
      device: 'The phone',
      app: 'Firefox',
    });
  });
});
