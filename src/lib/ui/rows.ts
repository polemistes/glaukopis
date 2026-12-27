import { tick } from 'svelte';

/**
 * The keys that go from row to row in a list whose rows take the focus one by one: up and down, Home and
 * End. Gives the row that has the focus now; nothing where the key is another, or there is no further row.
 */
export function rowsByKeys(event: KeyboardEvent, rows: Iterable<HTMLElement>): HTMLElement | null {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return null;
  const all = [...rows];
  const at = all.indexOf(event.currentTarget as HTMLElement);
  const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: all.length - 1 }[event.key];
  if (to === undefined) return null;
  // At the first and the last too: a key that goes no further is not the text's behind it.
  event.preventDefault();
  all[to]?.focus();
  return all[to] ?? null;
}

let named = 0;

/**
 * On the field, or the list, that keeps the focus while the arrows go through rows: says to who hears the
 * window read aloud which row they have come to, the one that is selected in the list (or has `data-at`).
 * `{@attach comesTo(() => list, () => at)}`, `at` being what changes as another row is come to.
 */
export const comesTo =
  (list: () => Element | undefined, at: () => unknown) => (node: HTMLElement) => {
    void at();
    const rows = list();
    void tick().then(() => {
      const row = rows?.querySelector('[data-at]') ?? rows?.querySelector('[aria-selected="true"]');
      if (!row) return node.removeAttribute('aria-activedescendant');
      row.id ||= `come-to-${++named}`;
      node.setAttribute('aria-activedescendant', row.id);
    });
  };
