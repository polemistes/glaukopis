import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SystemInfo } from '$lib/api/system';

// The place is mounted and pressed, so with the browser's Svelte: the tests
// otherwise run with the server's, in which nothing is followed.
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

// The snippets the settings of Snippets are written into, none until a test reads some.
const opened = vi.hoisted(() => ({ theNotebook: { current: null as unknown } }));
vi.mock('$lib/notebook/open.svelte', () => opened);

// What the shell says: the version, and where a setting is written.
const system = vi.hoisted(() => ({
  systemInfo: vi.fn(),
  settingsSet: vi.fn(async (_changed: unknown) => {}),
}));
vi.mock('$lib/api/system', async (original) => ({
  ...(await original<typeof import('$lib/api/system')>()),
  ...system,
}));
// The engine, which the section of the synchronization is told of.
vi.mock('$lib/api/sync', () => ({
  onSync: vi.fn(async () => () => {}),
  syncStatus: vi.fn(async () => ({
    on: false,
    server: null,
    name: null,
    state: 'off',
    last: null,
    problem: null,
    waiting: false,
  })),
  syncHome: vi.fn(),
  syncDevice: vi.fn(async () => 'SM-S908B'),
  syncStart: vi.fn(),
  syncJoin: vi.fn(),
  syncCode: vi.fn(),
  syncRename: vi.fn(),
  syncRemove: vi.fn(),
  syncStop: vi.fn(),
  syncNow: vi.fn(),
}));

const { flushSync, mount, tick, unmount } = await import('svelte');
const { default: SettingsPlace } = await import('./SettingsPlace.svelte');
const { Notebook } = await import('$lib/notebook/model/notebook.svelte');
const { languages } = await import('$lib/i18n');
const { settings } = await import('$lib/state/settings.svelte');
const { sync } = await import('$lib/sync/sync.svelte');

let done = () => {};

afterEach(() => {
  done();
  done = () => {};
  languages.current = 'en';
  settings.value.language = 'system';
  settings.value.theme = 'system';
  opened.theNotebook.current = null;
  vi.clearAllMocks();
});

const settle = async () => {
  await tick();
  await new Promise((resolve) => setTimeout(resolve, 20));
  flushSync();
};

async function setUp() {
  system.systemInfo.mockResolvedValue({ version: '0.2.15' } as SystemInfo);
  languages.interface = [
    { tag: 'sv', name: 'Svenska' },
    { tag: 'en', name: 'English' },
    { tag: 'nb', name: 'Norsk bokmål' },
    { tag: 'de', name: 'Deutsch' },
  ];
  languages.interfaceDefault = 'nb';
  sync.status = null;
  const target = document.createElement('div');
  document.body.append(target);
  const place = mount(SettingsPlace, { target });
  flushSync();
  await settle();
  done = () => {
    unmount(place);
    target.remove();
  };
  const language = () => target.querySelector<HTMLSelectElement>('[data-phone-language]')!;
  /** Chooses a language, as the system's chooser does. */
  const choose = (tag: string) => {
    const select = language();
    select.value = tag;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    flushSync();
  };
  const radios = () =>
    Array.from(target.querySelectorAll<HTMLButtonElement>('[data-phone-theme] [role="radio"]'));
  const radio = (label: string) => radios().find((r) => r.textContent?.trim() === label)!;
  const checked = () =>
    radios()
      .filter((r) => r.getAttribute('aria-checked') === 'true')
      .map((r) => r.textContent?.trim());
  return { target, language, choose, radios, radio, checked };
}

describe('the settings of the phone', () => {
  it('has its row at the top with Back, and under it the synchronization, the language, the colours and what this is, in that order', async () => {
    const { target } = await setUp();
    const root = target.querySelector('[data-phone-settings]')!;
    expect(root).not.toBeNull();
    expect(root.querySelector('[data-phone-bar]')?.textContent).toContain('Settings');
    expect(root.querySelector('[data-phone-back]')).not.toBeNull();
    expect(Array.from(root.querySelectorAll('h2')).map((h) => h.textContent)).toEqual([
      'Synchronization',
      'Photographs',
      'Language',
      'Colours',
      'About',
    ]);
    // The section of the synchronization is told that this device takes the snippets.
    expect(root.querySelector('[data-synchronization]')?.getAttribute('data-sync-takes')).toBe(
      'notes',
    );
  });

  describe('the photographs', () => {
    afterEach(() => {
      settings.value.phonePhotographs = { smaller: false, longest: 3000, quality: 85 };
    });

    it('are kept as they are where nothing is set, and made smaller of 3000 pixels at 85 when Smaller is chosen, saying that the photograph as it came is not kept', async () => {
      const { target } = await setUp();
      const section = target.querySelector('[data-phone-photographs]')!;
      const choice = (label: string) =>
        Array.from(section.querySelectorAll<HTMLButtonElement>('[role="radio"]')).find(
          (r) => r.textContent?.trim() === label,
        )!;
      expect(choice('As they are').getAttribute('aria-checked')).toBe('true');
      expect(section.querySelector('[data-phone-photographs-longest]')).toBeNull();
      choice('Smaller').click();
      flushSync();
      expect(settings.value.phonePhotographs).toEqual({
        smaller: true,
        longest: 3000,
        quality: 85,
      });
      const longest = section.querySelector<HTMLInputElement>(
        'input[data-phone-photographs-longest]',
      )!;
      expect(longest.value).toBe('3000');
      expect(section.querySelector('[data-phone-photographs-not-kept]')!.textContent).toBe(
        'Only the smaller photograph is kept, not the photograph as it came.',
      );
      longest.value = '2000';
      longest.dispatchEvent(new Event('change', { bubbles: true }));
      const quality = section.querySelector<HTMLInputElement>(
        'input[data-phone-photographs-quality]',
      )!;
      quality.value = '250';
      quality.dispatchEvent(new Event('change', { bubbles: true }));
      flushSync();
      // What cannot be used is held to what can.
      expect(settings.value.phonePhotographs).toEqual({
        smaller: true,
        longest: 2000,
        quality: 100,
      });
      // Written, so that what the tests after this write is theirs alone.
      await settings.flush();
    });
  });

  describe('the language', () => {
    it('offers the system’s first, with the language that is, then each language by its own name in order', async () => {
      const { language } = await setUp();
      const shown = Array.from(language().options).map((o) => [o.value, o.textContent]);
      expect(shown).toEqual([
        ['system', 'As the system (Norsk bokmål)'],
        ['de', 'Deutsch'],
        ['en', 'English'],
        ['nb', 'Norsk bokmål'],
        ['sv', 'Svenska'],
      ]);
      expect(language().value).toBe('system');
    });

    it('is kept when chosen, and As the system is kept as system', async () => {
      const { language, choose } = await setUp();
      choose('sv');
      expect(settings.value.language).toBe('sv');
      expect(language().value).toBe('sv');
      choose('system');
      expect(settings.value.language).toBe('system');
      expect(language().value).toBe('system');
      // It is written, after a moment, to the file of the settings.
      await new Promise((resolve) => setTimeout(resolve, 350));
      expect(system.settingsSet).toHaveBeenCalledWith({ language: 'system' });
    });

    it('shows a language chosen once and no longer offered as the system’s', async () => {
      settings.value.language = 'fi';
      const { language } = await setUp();
      expect(language().value).toBe('system');
    });

    it('is shown as the chosen one where the settings say so', async () => {
      settings.value.language = 'de';
      const { language } = await setUp();
      expect(language().value).toBe('de');
    });
  });

  describe('the colours', () => {
    it('are three, and the one kept is shown as chosen', async () => {
      const { radios, checked } = await setUp();
      expect(radios().map((r) => r.textContent?.trim())).toEqual([
        'As the system',
        'Light',
        'Dark',
      ]);
      expect(checked()).toEqual(['As the system']);
    });

    it('are kept when dark, light and the system’s are chosen', async () => {
      const { radio, checked, target } = await setUp();
      radio('Dark').click();
      flushSync();
      expect(settings.value.theme).toBe('dark');
      expect(checked()).toEqual(['Dark']);
      expect(target.querySelector('[data-phone-theme]')?.getAttribute('data-phone-theme')).toBe(
        'dark',
      );
      radio('Light').click();
      flushSync();
      expect(settings.value.theme).toBe('light');
      radio('As the system').click();
      flushSync();
      expect(settings.value.theme).toBe('system');
      await new Promise((resolve) => setTimeout(resolve, 350));
      expect(system.settingsSet).toHaveBeenCalledWith({ theme: 'system' });
    });

    it('show none as chosen where the file says Mellow or one’s own', async () => {
      settings.value.theme = 'mellow';
      const mellow = await setUp();
      expect(mellow.radios()).toHaveLength(3);
      expect(mellow.checked()).toEqual([]);
      done();
      done = () => {};
      settings.value.theme = 'own';
      const own = await setUp();
      expect(own.checked()).toEqual([]);
      // Chosen, one of the three takes its place.
      own.radio('Dark').click();
      flushSync();
      expect(settings.value.theme).toBe('dark');
    });
  });

  describe('the settings of Snippets', () => {
    /** The settings, with snippets read, a box among them made to receive where one is given. */
    async function withSnippets(prefix = '') {
      const notebook = new Notebook();
      notebook.load(null, []);
      const ideas = notebook.addBox('Ideas');
      notebook.addBox('Later');
      if (prefix) notebook.setPrefix(prefix);
      opened.theNotebook.current = notebook;
      const shown = await setUp();
      const receives = () =>
        shown.target.querySelector<HTMLSelectElement>('[data-phone-receives]')!;
      const field = () => shown.target.querySelector<HTMLInputElement>('[data-phone-prefix]')!;
      const hint = () => field().closest('.field')!.querySelector('.message')!.textContent;
      const typeIn = (words: string) => {
        field().value = words;
        field().dispatchEvent(new Event('input', { bubbles: true }));
        flushSync();
      };
      return { ...shown, notebook, ideas, receives, field, hint, typeIn };
    }

    it('are not there while the snippets are not read', async () => {
      const { target } = await setUp();
      expect(target.querySelector('[data-phone-snippets]')).toBeNull();
    });

    it('stand as a section of their own after the synchronization, named Snippets', async () => {
      const { target } = await withSnippets();
      const root = target.querySelector('[data-phone-settings]')!;
      expect(Array.from(root.querySelectorAll('h2')).map((h) => h.textContent)).toEqual([
        'Synchronization',
        'Snippets',
        'Photographs',
        'Language',
        'Colours',
        'About',
      ]);
    });

    it('offer every box for the one that receives, the one that does marked, and make the one chosen receive', async () => {
      const { notebook, ideas, receives } = await withSnippets();
      expect(Array.from(receives().options).map((o) => o.textContent)).toEqual([
        'Unsorted',
        'Ideas',
        'Later',
      ]);
      expect(receives().value).toBe(notebook.receiving);
      receives().value = ideas;
      receives().dispatchEvent(new Event('change', { bubbles: true }));
      flushSync();
      expect(notebook.receiving).toBe(ideas);
      expect(receives().value).toBe(ideas);
    });

    it('make the box that receives one step of undo, which gives it back', async () => {
      const { notebook, ideas, receives } = await withSnippets();
      const before = notebook.receiving;
      notebook.undoManager.clear();
      receives().value = ideas;
      receives().dispatchEvent(new Event('change', { bubbles: true }));
      flushSync();
      expect(notebook.receiving).toBe(ideas);
      notebook.undo();
      flushSync();
      expect(notebook.receiving).toBe(before);
    });

    it('follow a box made to receive elsewhere while the settings are shown', async () => {
      const { notebook, ideas, receives } = await withSnippets();
      notebook.receiveIn(ideas);
      flushSync();
      expect(receives().value).toBe(ideas);
    });

    it('show what names begin with as the document says it, and what a name then looks like', async () => {
      const { field, hint } = await withSnippets('Idea');
      expect(field().value).toBe('Idea');
      expect(hint()).toMatch(/^For example Idea \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    });

    it('show a name of the time alone where nothing is set', async () => {
      const { field, hint } = await withSnippets();
      expect(field().value).toBe('');
      expect(hint()).toMatch(/^For example \d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
    });

    it('write what is typed into the document as it is typed, and keep the field’s own words', async () => {
      const { notebook, field, hint, typeIn } = await withSnippets();
      typeIn('Owl ');
      expect(notebook.prefix).toBe('Owl');
      // The space just typed is still there to go on from.
      expect(field().value).toBe('Owl ');
      expect(hint()).toContain('For example Owl 20');
      typeIn('Owl  notes');
      expect(notebook.prefix).toBe('Owl notes');
      typeIn('');
      expect(notebook.prefix).toBe('');
      expect(hint()).toMatch(/^For example \d{4}/);
    });

    it('name the next snippet made by what is typed, and follow a change made elsewhere', async () => {
      const { notebook, field, typeIn } = await withSnippets();
      typeIn('Idea');
      const id = notebook.addTextSnippet();
      expect(notebook.snippet(id)!.name).toMatch(/^Idea \d{4}-/);
      notebook.setPrefix('Other');
      flushSync();
      expect(field().value).toBe('Other');
    });

    it('speak Bokmål when the interface does', async () => {
      const { target } = await withSnippets();
      languages.current = 'nb';
      flushSync();
      expect(target.querySelector('[data-phone-snippets] h2')!.textContent).toBe('Snutter');
      const labels = Array.from(target.querySelectorAll('[data-phone-snippets] label')).map((l) =>
        l.textContent!.trim(),
      );
      expect(labels).toEqual(['Snutter utenfra havner i', 'Navn begynner med']);
    });
  });

  it('says what the program is, with its version, and under it the licence', async () => {
    const { target } = await setUp();
    const about = target.querySelector('[data-phone-about]')!;
    expect(about.textContent).toContain('Glaukopis 0.2.15');
    expect(about.textContent).toContain('Free software under the GNU General Public License');
  });

  it('says the program’s name alone where the version cannot be asked', async () => {
    system.systemInfo.mockRejectedValue(new Error('not here'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const target = document.createElement('div');
    document.body.append(target);
    const place = mount(SettingsPlace, { target });
    flushSync();
    await settle();
    done = () => {
      unmount(place);
      target.remove();
      warn.mockRestore();
    };
    expect(target.querySelector('[data-phone-about] .name')?.textContent).toBe('Glaukopis');
  });

  it('speaks Bokmål when the interface does', async () => {
    const { target } = await setUp();
    languages.current = 'nb';
    flushSync();
    expect(Array.from(target.querySelectorAll('h2')).map((h) => h.textContent)).toEqual([
      'Synkronisering',
      'Bilder',
      'Språk',
      'Farger',
      'Om programmet',
    ]);
  });
});
