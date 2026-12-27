import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The window is mounted and written in, so with the browser's Svelte: the
// tests otherwise run with the server's, in which nothing is followed.
vi.mock(
  'svelte',
  // @ts-expect-error: the browser's Svelte, as a file, has no types of its own.
  () => import('../../../node_modules/svelte/src/index-client.js'),
);
vi.mock(
  'svelte/reactivity',
  // @ts-expect-error: the same.
  () => import('../../../node_modules/svelte/src/reactivity/index-client.js'),
);

const STYLE = `<?xml version="1.0" encoding="utf-8"?>
<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" version="1.0">
  <info>
    <title>My own</title>
    <id>my-own</id>
  </info>
  <citation>
    <layout delimiter="; "><text variable="title"/></layout>
  </citation>
</style>`;

const asked = vi.hoisted(() => ({
  save: vi.fn(async (_id: string, title: string, _xml: string) => ({ id: 'my-own', title })),
  confirm: vi.fn(async () => false),
}));
vi.mock('$lib/api/documents', async (original) => ({
  ...(await original<typeof import('$lib/api/documents')>()),
  stylesRead: async () => STYLE,
  stylesSave: asked.save,
  styleSample: async () => '',
}));
vi.mock('$lib/document/documents.svelte', () => ({
  documents: { style: () => ({ title: 'My own', own: true }), reload: async () => {} },
}));
vi.mock('$lib/references/library.svelte', () => ({
  library: { entries: [], load: async () => {}, get: () => undefined },
  sortEntries: () => [],
}));
vi.mock('$lib/ui/confirm.svelte', async (original) => ({
  ...(await original<typeof import('$lib/ui/confirm.svelte')>()),
  confirm: asked.confirm,
}));

const { flushSync, mount, unmount } = await import('svelte');
const { t } = await import('$lib/i18n');
const { default: StyleEditor } = await import('./StyleEditor.svelte');

HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true;
};

describe('the window in which a reference style is changed', () => {
  const onclose = vi.fn();
  let editor: ReturnType<typeof mount>;

  const button = (words: string) =>
    [...document.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === words || b.getAttribute('aria-label') === words,
    )!;
  const press = async (words: string) => {
    button(words).click();
    await new Promise((done) => setTimeout(done, 0));
    flushSync();
  };
  const write = (field: HTMLInputElement | HTMLTextAreaElement, value: string) => {
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    editor = mount(StyleEditor, {
      target: document.body,
      props: { id: 'my-own', onsaved: vi.fn(), onclose },
    });
    await vi.waitFor(() => {
      flushSync();
      expect(button(t('style-depth-source'))).toBeTruthy();
    });
  });
  afterEach(() => {
    unmount(editor);
    document.body.innerHTML = '';
  });

  it('asks before what is written in the source is thrown away, and saves it', async () => {
    await press(t('style-depth-source'));
    // Looked at alone, nothing is asked and there is nothing to save.
    expect(button(t('common-save')).disabled).toBe(true);
    const source = document.querySelector<HTMLTextAreaElement>('.source-view textarea')!;
    write(source, source.value.replace('delimiter="; "', 'delimiter=", "'));
    document.querySelector('dialog')!.dispatchEvent(new Event('cancel', { cancelable: true }));
    await vi.waitFor(() => expect(asked.confirm).toHaveBeenCalledTimes(1));
    expect(onclose).not.toHaveBeenCalled();
    expect(button(t('common-save')).disabled).toBe(false);
    await press(t('common-save'));
    expect(asked.save.mock.calls[0][2]).toContain('delimiter=", "');
  });

  it('is closed without a question where the source was only looked at', async () => {
    await press(t('style-depth-source'));
    await press(t('style-depth-options'));
    await press(t('common-cancel'));
    expect(asked.confirm).not.toHaveBeenCalled();
    expect(onclose).toHaveBeenCalledTimes(1);
  });

  it('saves a style of one’s own under another name alone', async () => {
    write(document.querySelector<HTMLInputElement>('input.name')!, 'Our own');
    expect(button(t('common-save')).disabled).toBe(false);
    await press(t('common-save'));
    expect(asked.save.mock.calls[0].slice(0, 2)).toEqual(['my-own', 'Our own']);
  });
});
