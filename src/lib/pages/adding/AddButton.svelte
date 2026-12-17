<script lang="ts">
  /**
   * **Add**, at the end of the bar of the pages: a menu of what can be drawn
   * on a page, a box, a picture, a line, a shape, or a frame that waits for an
   * image or an element (`drawing.svelte.ts`).
   * Pressed while something is chosen, it is given up.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import FileText from '@lucide/svelte/icons/file-text';
  import Image from '@lucide/svelte/icons/image';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import Shapes from '@lucide/svelte/icons/shapes';
  import Square from '@lucide/svelte/icons/square';
  import SquareDashed from '@lucide/svelte/icons/square-dashed';
  import { t } from '$lib/i18n';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { Added } from './adding';

  interface Props {
    /** What is being drawn now; nothing where nothing is. */
    adding: Added | null;
    disabled?: boolean;
    /** Only its sign, where the bar has little room. */
    narrow?: boolean;
    onadd: (added: Added | null) => void;
  }

  let { adding, disabled = false, narrow = false, onadd }: Props = $props();

  function menu(event: MouseEvent) {
    if (adding) return onadd(null);
    const item = (added: Added, label: string, icon: typeof Square) => ({
      label,
      icon,
      action: () => onadd(added),
    });
    openMenu(
      event.currentTarget as HTMLElement,
      [
        item('box', t('pages-add-box'), Square),
        item('picture', t('pages-add-picture'), Image),
        item('line', t('pages-add-line'), Minus),
        item('shape', t('pages-add-shape'), Shapes),
        { kind: 'separator' as const },
        item('image-frame', t('pages-add-image-frame'), SquareDashed),
        item('element-frame', t('pages-add-element-frame'), FileText),
      ],
      { align: 'end' },
    );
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
