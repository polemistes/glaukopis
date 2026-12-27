import { afterEach, expect, it, vi } from 'vitest';

// The window is mounted and read, so with the browser's Svelte.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
let words: Record<string, string[]> = {};
vi.mock('$lib/api/spelling', async (original) => ({
  ...(await original<typeof import('$lib/api/spelling')>()),
  spellingWords: vi.fn(async () => words),
}));

const { flushSync, mount, unmount } = await import('svelte');
const { languages } = await import('$lib/i18n');
const { default: OwnWordsDialog } = await import('./OwnWordsDialog.svelte');
const { Project } = await import('$lib/project/model/project.svelte');
type Project = InstanceType<typeof Project>;

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.setAttribute('open', '');
};
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.removeAttribute('open');
};

let shown: Record<string, unknown> | null = null;
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  languages.newTexts = 'en-US';
});

/** The language or the document whose words it opens on. */
async function opensOn(...open: Project[]): Promise<string> {
  const documents = open.map((project, n) => ({ id: `d${n}`, project }));
  shown = mount(OwnWordsDialog, { target: document.body, props: { documents, onclose: () => {} } });
  const list = await vi.waitFor(() => {
    flushSync();
    const found = document.querySelector<HTMLElement>('[data-words]')?.dataset.words;
    if (!found) throw new Error('not read yet');
    return found;
  });
  return list;
}

it('opens on the language of new texts, and on the first that has words where any has', async () => {
  languages.newTexts = 'grc';
  words = {};
  expect(await opensOn()).toBe('grc');
  void unmount(shown!);
  words = { nb: ['klang'] };
  expect(await opensOn()).toBe('nb');
});

it('has the words ignored in the documents that are open, each to be taken back', async () => {
  words = {};
  const [book, other] = [new Project(null), new Project(null)];
  book.begin('The wrath');
  other.begin('Nothing ignored');
  for (const word of ['menin', 'aeide']) book.ignoreWord(word);
  expect(await opensOn(other, book)).toBe('document:d1');
  const all = (what: string) => [...document.querySelectorAll<HTMLElement>(what)];
  const listed = () => all('[data-words] li').map((one) => one.textContent?.trim());
  expect(all('optgroup option').map((one) => one.textContent)).toEqual(['The wrath (2)']);
  expect(listed()).toEqual(['aeide', 'menin']);
  all('[data-words] li button')[1].click();
  flushSync();
  expect([...book.ignored]).toEqual(['aeide']);
  all('[data-words] li button')[0].click();
  flushSync();
  // The document stays in the list, though it ignores nothing now.
  expect(listed()).toEqual([]);
  expect(all('optgroup option').map((one) => one.textContent)).toEqual(['The wrath']);
});
