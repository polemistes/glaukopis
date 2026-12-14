import { describe, expect, it, vi } from 'vitest';
import type { Laying, PageOf } from '$lib/api/pages';
import type { MenuItem } from '$lib/ui/menu.svelte';
import { pageItems } from './menu';

const page = (laid?: PageOf['laid']): PageOf => ({
  stamp: 0,
  width: 400,
  height: 600,
  label: '4',
  ...(laid ? { laid } : {}),
});
const labels = (items: MenuItem[]) => items.map((item) => ('label' in item ? item.label : '—'));

describe('the menu of a page', () => {
  it('has nothing where the page cannot be laid by hand', () => {
    const act = { lay: vi.fn(), design: vi.fn() };
    expect(pageItems(page(), act)).toEqual([]);
    expect(pageItems(undefined, act)).toEqual([]);
  });

  it('takes a page away only where it has a place of its own', () => {
    const act = { lay: vi.fn(), design: vi.fn() };
    expect(labels(pageItems(page({ design: 'text' }), act))).toEqual([
      'Add a page after it',
      'Add a page before it',
      'Copy its boxes to a new page',
      '—',
      'Design…',
    ]);
    expect(labels(pageItems(page({ design: 'page-a', own: true, once: true }), act)).at(-1)).toBe(
      'Take the page away',
    );
  });

  it('lays the page as each entry says, with a new id for what it makes', () => {
    const laid: Laying[] = [];
    const act = { lay: (what: Laying) => void laid.push(what), design: vi.fn() };
    const items = pageItems(page({ design: 'page-a', own: true, once: true }), act);
    for (const item of items) if ('action' in item) item.action();
    expect(laid.map((what) => what.do)).toEqual(['after', 'before', 'copy', 'away']);
    expect(laid[0]).toMatchObject({ id: expect.stringMatching(/^[A-Za-z0-9_-]+$/) });
    expect(act.design).toHaveBeenCalledOnce();
  });
});
