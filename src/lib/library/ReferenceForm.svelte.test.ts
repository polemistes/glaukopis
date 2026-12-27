import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Draft } from '$lib/api/library';
import type { MenuItem } from '$lib/ui/menu.svelte';

// Mounted and followed, so with the browser's Svelte.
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

const { flushSync, mount, tick, unmount } = await import('svelte');
const { t } = await import('$lib/i18n');
const { menuState } = await import('$lib/ui/menu.svelte');
const { followFields } = await import('$lib/ui/field-undo');
const { default: ReferenceForm } = await import('./ReferenceForm.svelte');

const LONG = 'Concepts of the hero in archaic Greek poetry, in two lines';
const book = (title: string, author = {}): Draft => ({
  key: '',
  type: 'book',
  fields: { title },
  names: { author: [{ family: 'King', given: 'Martin', ...author }] },
});

let shown: Record<string, unknown> | null = null;
const props = $state<{ draft: Draft; onchange: () => void; keyError: string | null }>({
  draft: book(''),
  onchange: () => {},
  keyError: null,
});

const settled = async () => {
  flushSync();
  await tick();
  flushSync();
};

beforeEach(() => {
  document.body.innerHTML = '';
  // One line is as high as the field is at least; the long title takes two.
  vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockImplementation(function (
    this: HTMLTextAreaElement,
  ) {
    return this.value === LONG ? 49 : 28;
  });
  props.draft = book('The Singer of Tales');
  props.keyError = null;
  shown = mount(ReferenceForm, { target: document.body, props });
});
afterEach(() => {
  if (shown) void unmount(shown);
  shown = null;
  vi.restoreAllMocks();
});

describe('the form of a reference', () => {
  it('gives a field the room of its own words when another reference comes into it', async () => {
    const title = document.querySelector<HTMLTextAreaElement>('[data-field="title"] textarea')!;
    await settled();
    expect(title.style.height).toBe('30px');
    props.draft = book(LONG);
    await settled();
    expect(title.style.height).toBe('51px');
    props.draft = book('The Singer of Tales');
    await settled();
    expect(title.style.height).toBe('30px');
  });

  it('puts a title into small letters by its button, a step of its own that Ctrl+Z undoes', async () => {
    const done = followFields();
    const title = document.querySelector<HTMLTextAreaElement>('[data-field="title"] textarea')!;
    const press = () =>
      document.querySelector<HTMLButtonElement>('[data-sentence="title"]')!.click();
    const key = (k: string, shiftKey = false) => {
      const event = new KeyboardEvent('keydown', {
        key: k,
        code: `Key${k.toUpperCase()}`,
        ctrlKey: true,
        shiftKey,
        bubbles: true,
        cancelable: true,
      });
      title.dispatchEvent(event);
      return event.defaultPrevented;
    };
    await settled();
    // A field with nothing in it has no such button, nor has one that is no title of the work.
    expect(document.querySelectorAll('[data-sentence]')).toHaveLength(1);
    press();
    await settled();
    expect(title.value).toBe('The singer of tales');
    expect(document.activeElement).toBe(title);
    expect(key('z')).toBe(true);
    await settled();
    expect(title.value).toBe('The Singer of Tales');
    key('z', true);
    await settled();
    expect(title.value).toBe('The singer of tales');
    expect(props.draft.fields.title).toBe('The singer of tales');
    // What it held before is not put into another reference.
    await new Promise((later) => setTimeout(later));
    props.draft = book('The Homeric Hymns');
    await settled();
    key('z');
    await settled();
    expect(title.value).toBe('The Homeric Hymns');
    done();
  });

  it('brings the citation key into view where it was not taken', async () => {
    const into = vi.fn();
    Element.prototype.scrollIntoView = into;
    await settled();
    expect(into).not.toHaveBeenCalled();
    props.keyError = 'The citation key “lord1960” is already in use.';
    await settled();
    expect((into.mock.contexts[0] as HTMLElement).dataset.field).toBe('key');
  });
});

describe('a name of a reference', () => {
  const single = () => {
    document.querySelector<HTMLButtonElement>('[data-field="author"] .more')!.click();
    const item = (menuState.current!.items as MenuItem[]).find(
      (one) => 'label' in one && one.label === t('library-names-kept-whole'),
    ) as Extract<MenuItem, { action: () => void }>;
    item.action();
    flushSync();
  };

  it('keeps all of its parts in a single field, and has them back', async () => {
    props.draft = book('Strength to Love', { suffix: 'Jr.', prefix: 'von' });
    await settled();
    single();
    expect(document.querySelector<HTMLInputElement>('.whole')!.value).toBe('Martin von King Jr.');
    single();
    expect(props.draft.names.author[0]).toMatchObject({
      family: 'King',
      given: 'Martin',
      prefix: 'von',
      suffix: 'Jr.',
      literal: false,
    });
  });

  it('has its menu by the key for one in its field, which Tab does not come to, and the cursor stays in it', async () => {
    props.draft = book('Strength to Love');
    await settled();
    const field = document.querySelector<HTMLInputElement>('[data-field="author"] input')!;
    field.focus();
    const init = { key: 'F10', shiftKey: true, bubbles: true, cancelable: true };
    field.dispatchEvent(new KeyboardEvent('keydown', init));
    const { items } = menuState.current!;
    const whole = (items as MenuItem[]).find(
      (one) => 'label' in one && one.label === t('library-names-kept-whole'),
    ) as Extract<MenuItem, { action: () => void }>;
    menuState.close();
    whole.action();
    flushSync();
    await settled();
    expect(document.activeElement).toBe(document.querySelector('.whole'));
  });

  it('is divided where it was one field from the first', async () => {
    props.draft = book('Homer', { family: 'Gregory Nagy', given: '', literal: true });
    await settled();
    single();
    expect(props.draft.names.author[0]).toMatchObject({ family: 'Nagy', given: 'Gregory' });
  });
});
