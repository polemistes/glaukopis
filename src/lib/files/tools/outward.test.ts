import { beforeEach, describe, expect, it, vi } from 'vitest';

const linux = vi.hoisted(() => ({ on: true }));
vi.mock('$lib/shell/paste', () => ({
  get pastesThroughGtk() {
    return linux.on;
  },
}));
const calls = vi.hoisted(() => ({
  copied: [] as string[][],
  opened: [] as string[],
  openedWith: [] as string[][],
}));
vi.mock('$lib/api/clipboard', () => ({
  clipboardFiles: async (hashes: string[]) => {
    calls.copied.push(hashes);
    return true;
  },
}));
vi.mock('$lib/api/notebook', () => ({
  notebookFile: async (hash: string) => ({ path: `attachments/${hash.slice(0, 2)}/${hash}/a.png` }),
}));
vi.mock('$lib/api/library', () => ({
  attachmentOpen: async (path: string) => void calls.opened.push(path),
  attachmentOpenWith: async (path: string, program: string) =>
    void calls.openedWith.push([path, program]),
  attachmentOpenAsking: async () => true,
  attachmentReveal: async () => {},
}));

import { settings } from '$lib/state/settings.svelte';
import { canCopy, copyFiles, openElsewhere, outwardItems, storeFileAt } from './outward';

const A = 'a'.repeat(64);
const B = 'b'.repeat(64);

function labels(files: Parameters<typeof outwardItems>[0]): string[] {
  return outwardItems(files).flatMap((i) => ('label' in i ? [i.label] : []));
}

describe('a file of the store taken out of Glaukopis', () => {
  beforeEach(() => {
    linux.on = true;
    calls.copied = [];
    calls.opened = [];
    calls.openedWith = [];
    settings.value.openWith = {};
  });

  it('offers Open, Open with, Copy and Show for one file, and Copy alone for several', () => {
    expect(labels([{ hash: A, extension: 'pdf' }])).toEqual([
      'Open in another program',
      'Open with…',
      'Copy',
      'Show in the file manager',
    ]);
    expect(labels([{ hash: A }, { hash: B }])).toEqual(['Copy these 2']);
    expect(labels([])).toEqual([]);
  });

  it('copies any files on Linux, and elsewhere one picture alone', () => {
    expect(canCopy([{ hash: A, extension: 'pdf' }, { hash: B }])).toBe(true);
    linux.on = false;
    expect(canCopy([{ hash: A, extension: 'JPG' }])).toBe(true);
    expect(canCopy([{ hash: A, extension: 'pdf' }])).toBe(false);
    expect(
      canCopy([
        { hash: A, extension: 'png' },
        { hash: B, extension: 'png' },
      ]),
    ).toBe(false);
    expect(labels([{ hash: A, extension: 'pdf' }])).toEqual([
      'Open in another program',
      'Open with…',
      'Show in the file manager',
    ]);
  });

  it('copies by the hashes, and opens by where the file is', async () => {
    await copyFiles([{ hash: A }, { hash: B }]);
    expect(calls.copied).toEqual([[A, B]]);
    await openElsewhere(A);
    expect(calls.opened).toEqual([`attachments/aa/${A}/a.png`]);
  });

  it('names the program chosen for the type, and opens the files of that type in it', async () => {
    settings.value.openWith = { png: { program: '/usr/bin/gimp', name: 'GIMP' } };
    expect(labels([{ hash: A, extension: 'png' }])[0]).toBe('Open in GIMP');
    expect(labels([{ hash: A, extension: 'pdf' }])[0]).toBe('Open in another program');
    await openElsewhere(A);
    expect(calls.openedWith).toEqual([[`attachments/aa/${A}/a.png`, '/usr/bin/gimp']]);
    expect(calls.opened).toEqual([]);
  });

  it('finds the file a press fell on: marked as one, or a picture of a text', () => {
    document.body.innerHTML = `
      <div data-store-file="${A}" data-store-ending="png"><img alt=""><span id="in">x</span></div>
      <p><img id="picture" data-picture="${B}.jpg" alt=""></p>
      <p id="none">words</p>`;
    expect(storeFileAt(document.getElementById('in'))).toEqual({ hash: A, extension: 'png' });
    expect(storeFileAt(document.getElementById('picture'))).toEqual({ hash: B, extension: 'jpg' });
    expect(storeFileAt(document.getElementById('none'))).toBeNull();
    expect(storeFileAt(null)).toBeNull();
  });
});
