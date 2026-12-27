import { describe, expect, it } from 'vitest';
import guide from '/docs/guide.md?raw';
import { HELP_OFFERED } from './help-ui.svelte';
import { has, t } from '$lib/i18n';
import {
  KEYS,
  TOGETHER,
  clashes,
  formatKeys,
  keyLabel,
  keyOf,
  keysFor,
  kindKeyOf,
  matches,
  wordsOf,
  shortcuts,
  type Place,
} from './keys.svelte';

const press = (key: string, more: Partial<KeyboardEventInit> & { code?: string } = {}) =>
  new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more });

describe('the keys', () => {
  it('mean one thing wherever they hold, or say which takes precedence', () => {
    const found = clashes().map(
      ([a, b]) => `${a.keys}: ${a.id} (${a.place}) and ${b.id} (${b.place})`,
    );
    expect(found).toEqual([]);
  });

  it('have Help and its F1 only where Help is offered, which it is not for now', () => {
    expect(KEYS.some((e) => e.id === 'help')).toBe(HELP_OFFERED);
    expect(KEYS.some((e) => e.keys === 'F1')).toBe(HELP_OFFERED);
    // What the key would be is still known, for the day it is offered again.
    expect(keysFor('help')).toBe('F1');
    expect(HELP_OFFERED).toBe(false);
  });

  it('let Help be bound while it is not offered, with the keys bound beside it, and do nothing at F1', () => {
    let done = '';
    const unbind = shortcuts.bind({
      help: () => (done += 'help '),
      settings: () => (done += 'settings '),
    });
    try {
      expect(shortcuts.handle(press('F1', { code: 'F1' }))).toBe(HELP_OFFERED);
      expect(shortcuts.handle(press(',', { code: 'Comma', ctrlKey: true }))).toBe(true);
      expect(done).toBe(HELP_OFFERED ? 'help settings ' : 'settings ');
    } finally {
      unbind();
    }
    expect(() => shortcuts.bind({ 'no-such-key': () => {} })).toThrow();
  });

  it('are told of in the guide also where they do something else while one writes', () => {
    const table = guide.slice(guide.indexOf('\n## Keys\n')).split('\n## ')[1];
    const rows = table.split('\n').filter((row) => row.startsWith('| **'));
    const words = (id: string) => t(wordsOf(id));
    for (const { id, keys, over } of KEYS.filter((e) => e.place === 'writing')) {
      const others = (over ?? []).filter((other) => words(other) !== words(id));
      const told = rows.filter((row) => row.split(' | ')[0].includes(`**${keys}**`));
      if (others.length)
        expect(
          told.some((row) => row.includes('In the text')),
          id,
        ).toBe(true);
    }
  });

  it('stand in the guide, every one of them', () => {
    const table = guide.slice(guide.indexOf('\n## Keys\n')).split('\n## ')[1];
    const rows = table.split('\n');
    const words: Record<string, string> = { '↑': 'Up', '↓': 'Down', '←': 'Left', '→': 'Right' };
    // Several arrows are one entry, and several keys; = is where some keyboards have the +.
    const written = ({ keys }: { keys: string }) => {
      const [, held, arrows] = /^(.*?)([↑↓←→]+)$/.exec(keys) ?? [];
      if (!arrows) return [[keys.replace(/=$/, '+')]];
      return [...arrows].map((sign) => [`${held}${sign}`, `${held}${words[sign]}`]);
    };
    const missing = KEYS.filter((e) => e.keys && !/^Ctrl\+Alt\+[1-8]$/.test(e.keys)).flatMap((e) =>
      written(e)
        .filter((ways) => !ways.some((way) => table.includes(`**${way}**`)))
        // With Shift, the arrows are told of beside what they do without it.
        .filter(
          ([way]) =>
            !/^Shift\+[↑↓←→]$/.test(way) ||
            !rows.some((row) => row.includes(`**${way.slice(-1)}**`) && row.includes('**Shift**')),
        )
        .map((ways) => `${e.id}: ${ways[0]}`),
    );
    expect(missing).toEqual([]);
  });

  it('find a clash that is not declared', () => {
    const found = clashes([
      { id: 'a', keys: 'Ctrl+,', place: 'everywhere' },
      { id: 'b', keys: 'Ctrl+,', place: 'writing' },
      { id: 'c', keys: 'Ctrl+F', place: 'library' },
      { id: 'd', keys: 'Ctrl+F', place: 'files' },
    ]);
    expect(found.map(([a, b]) => `${a.id}+${b.id}`)).toEqual(['a+b']);
  });

  it('are in force together both ways, wherever two places are', () => {
    const places = Object.keys(TOGETHER) as Place[];
    const oneWay = places.flatMap((a) =>
      places
        .filter((b) => TOGETHER[a].includes(b) && !TOGETHER[b].includes(a))
        .map((b) => `${a} has ${b}, but ${b} has not ${a}`),
    );
    expect(oneWay).toEqual([]);
    // The files of the library have the keys that hold everywhere, whichever comes first in the table.
    for (const order of [
      ['everywhere', 'files'],
      ['files', 'everywhere'],
    ] as const) {
      const found = clashes(order.map((place, i) => ({ id: `k${i}`, keys: 'Ctrl+K', place })));
      expect(found.length, order.join(' before ')).toBe(1);
    }
  });

  it('have each a name of its own, and words for it', () => {
    const ids = KEYS.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !has(wordsOf(id)))).toEqual([]);
    const places = [...new Set(KEYS.map((k) => k.place))];
    expect(places.filter((p) => !has(`keys-place-${p}`))).toEqual([]);
  });

  it('are known as they are pressed, on keyboards of other letters and signs too', () => {
    const entry = (keys: string) => ({ id: 'x', keys, place: 'everywhere' as const });
    expect(
      matches(entry('Ctrl+Shift+R'), press('R', { ctrlKey: true, shiftKey: true, code: 'KeyR' })),
    ).toBe(true);
    // A Greek keyboard writes ρ where the R is.
    expect(
      matches(entry('Ctrl+Shift+R'), press('Ρ', { ctrlKey: true, shiftKey: true, code: 'KeyR' })),
    ).toBe(true);
    // A Norwegian one has / over the 7.
    expect(
      matches(entry('Ctrl+/'), press('/', { ctrlKey: true, shiftKey: true, code: 'Digit7' })),
    ).toBe(true);
    expect(matches(entry('Ctrl+1'), press('1', { ctrlKey: true, code: 'Digit1' }))).toBe(true);
    // A French one writes & where the 1 is.
    expect(matches(entry('Ctrl+1'), press('&', { ctrlKey: true, code: 'Digit1' }))).toBe(true);
    expect(
      matches(entry('Ctrl+1'), press('1', { ctrlKey: true, shiftKey: true, code: 'Digit1' })),
    ).toBe(false);
    expect(matches(entry('F8'), press('F8'))).toBe(true);
    expect(matches(entry('Shift+F8'), press('F8'))).toBe(false);
    expect(matches(entry(''), press('x'))).toBe(false);
  });

  it('give a paragraph a kind by Ctrl+Alt and a digit, but not by AltGr, which writes', () => {
    const chord = (key: string, code: string, more: Partial<KeyboardEventInit> = {}) =>
      new KeyboardEvent('keydown', { key, code, ctrlKey: true, altKey: true, ...more });
    expect(kindKeyOf(chord('1', 'Digit1'))).toBe('1');
    expect(kindKeyOf(chord('0', 'Digit0'))).toBe('0');
    // A Mac writes a sign with Option and a digit: the digit under it is the key.
    expect(kindKeyOf(chord('¡', 'Digit1', { ctrlKey: false, metaKey: true }))).toBe('1');
    expect(kindKeyOf(chord('2', 'Digit2', { shiftKey: true }))).toBeNull();
    expect(kindKeyOf(chord('c', 'KeyC'))).toBeNull();
    expect(kindKeyOf(press('1', { ctrlKey: true, code: 'Digit1' }))).toBeNull();
    // On Windows, AltGr comes as Ctrl+Alt: with 2 on a Norwegian keyboard it writes @.
    const altGr = chord('@', 'Digit2');
    Object.defineProperty(altGr, 'getModifierState', { value: (m: string) => m === 'AltGraph' });
    expect(kindKeyOf(altGr)).toBeNull();
    expect(shortcuts.handle(altGr)).toBe(false);
    expect(keysFor('writing-kind-7')).toBe('Ctrl+Alt+7');
    expect(wordsOf('writing-kind-7')).toBe('keys-writing-kind');
    expect(wordsOf('writing-bold')).toBe('keys-writing-bold');
  });

  it('are a Latin letter that is written, wherever it is on the keyboard', () => {
    const entry = (keys: string) => ({ id: 'x', keys, place: 'everywhere' as const });
    // A German keyboard has its Z where others have the Y: Ctrl+Z there is undo, not redo.
    const z = press('z', { ctrlKey: true, code: 'KeyY' });
    expect(matches(entry('Ctrl+Z'), z)).toBe(true);
    expect(matches(entry('Ctrl+Y'), z)).toBe(false);
    // A Greek one writes ζ where the Z is, a Russian one я.
    expect(matches(entry('Ctrl+Z'), press('ζ', { ctrlKey: true, code: 'KeyZ' }))).toBe(true);
    expect(matches(entry('Ctrl+Z'), press('я', { ctrlKey: true, code: 'KeyZ' }))).toBe(true);
  });

  it('zoom a file in a side with + where it is a key and where it is over the =', () => {
    const larger = KEYS.filter((k) => k.id.startsWith('viewer-zoom-in'));
    const any = (event: KeyboardEvent) => larger.some((k) => matches(k, event));
    // A Norwegian keyboard has + of its own; an English one over the =, with Shift.
    expect(any(press('+', { ctrlKey: true, code: 'Minus' }))).toBe(true);
    expect(any(press('+', { ctrlKey: true, shiftKey: true, code: 'Equal' }))).toBe(true);
    expect(any(press('=', { ctrlKey: true, code: 'Equal' }))).toBe(true);
    expect(any(press('-', { ctrlKey: true, code: 'Minus' }))).toBe(false);
  });

  it('give the letter of a key to a view that matches it, on a Greek or a Russian keyboard too', () => {
    const key = (key: string, code: string) => keyOf({ key, code });
    expect(key('a', 'KeyA')).toBe('a');
    expect(key('A', 'KeyA')).toBe('a');
    expect(key('α', 'KeyA')).toBe('a');
    expect(key('Α', 'KeyA')).toBe('a');
    expect(key('ф', 'KeyA')).toBe('a');
    expect(key('ψ', 'KeyC')).toBe('c');
    // Where the keyboard has another Latin letter, that letter: the A of a French keyboard is where others have the Q.
    expect(key('a', 'KeyQ')).toBe('a');
    expect(key('F3', 'F3')).toBe('f3');
    expect(key('Enter', 'Enter')).toBe('enter');
    // A sign is the sign, not the digit under it.
    expect(key('/', 'Digit7')).toBe('/');
    expect(key('&', 'Digit1')).toBe('&');
  });

  it('are shown as the computer names them', () => {
    const pc = (keys: string) => formatKeys(keys, false);
    const mac = (keys: string) => formatKeys(keys, true);
    for (const keys of ['Ctrl+Shift+Z', 'Ctrl+Alt+K', 'Alt+Shift+↓', 'F8', 'Enter', 'Ctrl+=']) {
      expect(pc(keys)).toBe(keys);
    }
    expect(mac('Ctrl+Shift+Z')).toBe('⇧⌘Z');
    expect(mac('Ctrl+Alt+K')).toBe('⌥⌘K');
    expect(mac('Ctrl+Alt+Shift+U')).toBe('⌥⇧⌘U');
    expect(mac('Alt+Shift+↓')).toBe('⌥⇧↓');
    expect(mac('Ctrl+Enter')).toBe('⌘↩');
    expect(mac('Shift+Tab')).toBe('⇧⇥');
    // Cmd+Tab is the system's own.
    expect(mac('Ctrl+Tab')).toBe('⌃⇥');
    expect(mac('Ctrl+/')).toBe('⌘/');
    expect(mac('Ctrl+=')).toBe('⌘=');
    expect(mac('Ctrl+-')).toBe('⌘-');
    expect(mac("Ctrl+'")).toBe("⌘'");
    expect(mac('Shift+F8')).toBe('⇧F8');
    expect(mac('Del')).toBe('⌦');
    expect(mac('Esc')).toBe('⎋');
    expect(mac('Space')).toBe('Space');
    expect(mac('Ctrl')).toBe('⌘');
    expect(mac('@')).toBe('@');
    expect(mac('')).toBe('');
    // What is no keys is left as it is.
    expect(mac('Double-click')).toBe('Double-click');
    // Every key of the table is shown without a plus sign on a Mac, but where the key is one.
    for (const k of KEYS.filter((k) => k.keys)) {
      expect(mac(k.keys).replace(/\+$/, ''), k.id).not.toContain('+');
    }
    // Here, which is no Mac.
    expect(keyLabel(keysFor('sheet'))).toBe('Ctrl+/');
    expect(keysFor('palette')).toBe('Ctrl+K');
  });

  it('are written in menus and tooltips by the table, not by hand', () => {
    // A shortcut with Ctrl or Alt in it is taken from the table by `keysFor`, so that a key changed there is changed everywhere it is shown.
    const sources = import.meta.glob('/src/**/*.{ts,svelte}', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    expect(Object.keys(sources).length).toBeGreaterThan(100);
    const byHand = Object.entries(sources)
      .filter(([path]) => !path.endsWith('.test.ts') && !path.endsWith('shell/keys.svelte.ts'))
      .flatMap(([path, text]) =>
        [
          ...text.matchAll(
            /shortcut\s*(?:=\{?|:)[^\n]*?["'`]([^"'`\n]*(?:Ctrl|Alt)\+[^"'`\n]*)["'`]/g,
          ),
        ].map((m) => `${path}: ${m[1]}`),
      );
    expect(byHand).toEqual([]);
  });

  it('do what is bound, while it is bound, and leave what another has taken', () => {
    let done = 0;
    const unbind = shortcuts.bind({ print: () => done++ });
    expect(shortcuts.handle(press('p', { ctrlKey: true }))).toBe(true);
    const taken = press('p', { ctrlKey: true });
    taken.preventDefault();
    expect(shortcuts.handle(taken)).toBe(false);
    unbind();
    expect(shortcuts.handle(press('p', { ctrlKey: true }))).toBe(false);
    expect(done).toBe(1);
  });

  it('leave what AltGr writes alone', () => {
    let done = 0;
    const unbind = shortcuts.bind({ 'review-accept': () => done++ });
    const altGr = press('y', { ctrlKey: true, altKey: true, code: 'KeyY' });
    Object.defineProperty(altGr, 'getModifierState', { value: (k: string) => k === 'AltGraph' });
    expect(shortcuts.handle(altGr)).toBe(false);
    expect(shortcuts.handle(press('y', { ctrlKey: true, altKey: true, code: 'KeyY' }))).toBe(true);
    unbind();
    expect(done).toBe(1);
  });

  it('of a document are not done behind an open dialog, and those that hold everywhere are', () => {
    const done: string[] = [];
    const unbind = shortcuts.bind({
      undo: () => done.push('undo'),
      'close-side': () => done.push('close-side'),
      'document-settings': () => done.push('document-settings'),
      settings: () => done.push('settings'),
    });
    const dialog = document.createElement('dialog');
    dialog.innerHTML = '<input /><button type="button">Remove</button>';
    dialog.setAttribute('open', '');
    document.body.append(dialog);
    const pressIn = (at: string, event: KeyboardEvent) => {
      dialog.querySelector(at)!.dispatchEvent(event);
      return shortcuts.handle(event);
    };
    const undo = () => press('z', { ctrlKey: true, code: 'KeyZ' });
    const close = () => press('w', { ctrlKey: true, code: 'KeyW' });
    try {
      expect(pressIn('button', undo())).toBe(false);
      expect(pressIn('button', close())).toBe(false);
      expect(pressIn('input', close())).toBe(false);
      expect(pressIn('input', press('D', { ctrlKey: true, shiftKey: true, code: 'KeyD' }))).toBe(
        false,
      );
      expect(done).toEqual([]);
      // What opens and closes a dialog of its own goes on doing so.
      expect(pressIn('input', press(',', { ctrlKey: true, code: 'Comma' }))).toBe(true);
      expect(done).toEqual(['settings']);
      dialog.remove();
      expect(shortcuts.handle(undo())).toBe(true);
      expect(shortcuts.handle(close())).toBe(true);
      expect(done).toEqual(['settings', 'undo', 'close-side']);
    } finally {
      dialog.remove();
      unbind();
    }
  });
});
