import { describe, expect, it, vi } from 'vitest';
import { languageName, t } from '$lib/i18n';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { spellingRowItems, type SpellingRowMenu } from './row-menu';

type Item = Extract<MenuItem, { label: string }>;

const labelled = (items: MenuItem[]) =>
  items.filter((i): i is Item => 'label' in i && typeof i.label === 'string');
const find = (items: MenuItem[], label: string) => labelled(items).find((i) => i.label === label);

function menu(over: Partial<SpellingRowMenu> = {}) {
  const asked = {
    turn: vi.fn(),
    turnCase: vi.fn(),
    setDocument: vi.fn(),
    setSelection: vi.fn(),
  };
  const items = spellingRowItems({
    on: true,
    caseSensitive: true,
    turn: asked.turn,
    turnCase: asked.turnCase,
    document: { language: 'nb', set: asked.setDocument, other: vi.fn() },
    selection: { language: 'nb', current: null, set: asked.setSelection, other: vi.fn() },
    ...over,
  });
  return { items, asked };
}

describe('the menu of spelling in the row of writing tools', () => {
  it('turns spelling and its holding to case, each ticked as it is', () => {
    const { items, asked } = menu({ caseSensitive: false });
    const check = find(items, t('spelling-menu-check'))!;
    const kept = find(items, t('spelling-case'))!;
    expect(check).toMatchObject({ checked: true });
    expect(kept).toMatchObject({ checked: false });
    (check as { action: () => void }).action();
    (kept as { action: () => void }).action();
    expect(asked.turn).toHaveBeenCalledOnce();
    expect(asked.turnCase).toHaveBeenCalledOnce();
  });

  it('gives the document its language, the one in force ticked', () => {
    const { items, asked } = menu();
    const sub = find(items, t('spelling-menu-document-language')) as Item & { items: MenuItem[] };
    const norwegian = find(sub.items, languageName('nb'))!;
    expect(norwegian).toMatchObject({ checked: true });
    const english = find(sub.items, languageName('en-GB'))! as { action: () => void };
    english.action();
    expect(asked.setDocument).toHaveBeenCalledWith('en-GB');
    expect(find(sub.items, t('editor-language-other'))).toBeTruthy();
  });

  it('offers a language of its own that is none of the usual ones, first', () => {
    const { items } = menu({ document: { language: 'akk', set: vi.fn(), other: vi.fn() } });
    const sub = find(items, t('spelling-menu-document-language')) as Item & { items: MenuItem[] };
    expect(labelled(sub.items)[0]).toMatchObject({ label: languageName('akk'), checked: true });
  });

  it('has no language of the document where the text has no document', () => {
    const { items } = menu({ document: null });
    expect(find(items, t('spelling-menu-document-language'))).toBeUndefined();
  });

  it('sets the language of what is selected, and is off where nothing is', () => {
    const { items, asked } = menu();
    const sub = find(items, t('spelling-menu-selection-language')) as Item & {
      items: MenuItem[];
      disabled?: boolean;
    };
    expect(sub.disabled).toBeFalsy();
    const english = find(sub.items, languageName('en-GB'))! as { action: () => void };
    english.action();
    expect(asked.setSelection).toHaveBeenCalledWith('en-GB');
    const none = menu({ selection: null }).items;
    expect(find(none, t('spelling-menu-selection-language'))).toMatchObject({ disabled: true });
  });
});
