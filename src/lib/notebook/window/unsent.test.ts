import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NoteText } from '$lib/api/notewindow';

const send = vi.hoisted(() => vi.fn(async (_text: unknown) => {}));
vi.mock('$lib/api/notewindow', () => ({ noteWindowSend: send }));

const { begunWith } = await import('./unsent');

const words = (text: string) => ({ type: 'text', text });
const line = (...content: object[]) => ({ type: 'paragraph', attrs: { kind: 'text' }, content });
const PNG = 'a'.repeat(64);
const image = (...content: object[]) => ({
  type: 'figure',
  attrs: { file: PNG, extension: 'png', name: 'owl.png' },
  content,
});
const note = (...content: object[]): NoteText => ({
  doc: { type: 'doc', content },
  words: 'The words by themselves',
  files: [{ hash: PNG, name: 'owl.png' }],
  title: 'Owls',
});
beforeEach(() => void send.mockReset());

describe('a text that was not sent', () => {
  it('is shown as it was kept, or by its words where it has no text', async () => {
    const now = note(line(words('Before')), image());
    expect(await begunWith(now)).toEqual({ unsent: now, isSent: false });
    const alone = { ...now, doc: null };
    expect(await begunWith(alone)).toEqual({ unsent: alone, isSent: false });
    expect(await begunWith(null)).toEqual({ unsent: null, isSent: false });
    expect(send).not.toHaveBeenCalled();
  });

  it('of an earlier version has all that stood on a sheet of rich text, and its captions', async () => {
    const sheet = { type: 'rich', content: [line(words('On the sheet')), image(words('The owl'))] };
    const { unsent, isSent } = await begunWith(note(line(words('Before')), sheet));
    expect(isSent).toBe(false);
    const { content } = unsent!.doc as { content: { type: string; attrs: object }[] };
    expect(content.map((node) => node.type)).toEqual([
      'paragraph',
      'paragraph',
      'figure',
      'paragraph',
    ]);
    expect(content[2].attrs).toMatchObject({ file: PNG });
    expect(JSON.stringify(content)).toMatch(/Before.*On the sheet.*The owl/);
    expect(unsent).toMatchObject({ title: 'Owls', files: [{ hash: PNG }] });
  });

  it('that cannot stand in the window whole is sent as it was kept, and one that cannot be sent stays', async () => {
    const said = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const failed = vi.spyOn(console, 'error').mockImplementation(() => {});
    const strange = note(line(words('Before')), { type: 'strange', content: [words('More')] });
    const numbered = note(line({ type: 'refmark', attrs: { label: '3:16' } }, words('In')));
    for (const one of [strange, numbered]) {
      expect(await begunWith(one)).toEqual({ unsent: null, isSent: true });
      expect(send).toHaveBeenLastCalledWith(one);
    }
    send.mockRejectedValueOnce(new Error('the disk is full'));
    expect(await begunWith(strange)).toEqual({ unsent: strange, isSent: false });
    said.mockRestore();
    failed.mockRestore();
  });
});
