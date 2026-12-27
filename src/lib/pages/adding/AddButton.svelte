<script lang="ts" module>
  import { t } from '$lib/i18n';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { ADDS } from '../doing/actions';
  import type { Adds } from './adding';

  interface Adding {
    /** There is no page to draw anything on, but one can be added. */
    bare?: boolean;
    /** How a page is added, as entries of the menu. */
    pages: () => MenuItem[];
    onadd: (added: Adds | null) => void;
  }

  /** The menu of **Add**: also where the bar has no room for its button, and has it in More. */
  export function addItems({ bare = false, pages, onadd }: Adding): MenuItem[] {
    const all = ADDS.map(({ what, name, icon }) => ({
      label: t(name),
      icon,
      disabled: bare,
      action: () => onadd(what),
    }));
    // What waits for something stands by itself.
    const waits = ADDS.findIndex(({ what }) => what === 'image-frame');
    return [
      ...all.slice(0, waits),
      { kind: 'separator' as const },
      ...all.slice(waits),
      { kind: 'separator' as const },
      ...pages(),
    ];
  }
</script>

<script lang="ts">
  /**
   * **Add**, at the end of the bar of the pages: a menu of what can be drawn
   * on a page, a text box, a picture, a line, a shape, one drawn point by point, an image box, or an
   * element box, which waits for an element (`drawing.svelte.ts`); and last a page.
   * Pressed while something is chosen, it is given up.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Plus from '@lucide/svelte/icons/plus';
  import { tooltip } from '$lib/ui/tooltip';

  interface Props extends Adding {
    /** What is being drawn now; nothing where nothing is. */
    adding: Adds | null;
    disabled?: boolean;
    /** Only its sign, where the bar has little room. */
    narrow?: boolean;
  }

  let { adding, disabled = false, bare = false, narrow = false, pages, onadd }: Props = $props();

  function menu(event: MouseEvent) {
    if (adding) return onadd(null);
    openMenu(event.currentTarget as HTMLElement, addItems({ bare, pages, onadd }), {
      align: 'end',
    });
  }
</script>

<button
  type="button"
  class="add"
  class:on={!!adding}
  aria-haspopup="menu"
  aria-pressed={!!adding}
  aria-label={t('pages-add')}
  {disabled}
  data-pages-add={adding ?? ''}
  use:tooltip={narrow ? { text: t('pages-add'), side: 'bottom' } : null}
  onclick={menu}
>
  <Plus size={14} />
  {#if !narrow}<span>{t('pages-add')}</span>{/if}
  <ChevronDown size={12} />
</button>

<style>
  .add {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 24px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .add:hover:not(:disabled) {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .add.on {
    background: var(--accent-soft);
    color: var(--ink);
  }
  .add:disabled {
    opacity: 0.4;
    cursor: default;
  }
</style>
