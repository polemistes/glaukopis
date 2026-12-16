<!--
  What an element is, in a quiet word where the element is: in its row, over its
  name, on its box: the level or the other part, by what the writer calls it, as
  the core tells it. Pressed, it is the menu *Set as* of the element's own menu,
  for all that are chosen where this is one of them. What the writer set it as
  is green; what it is by its place alone is fainter. One that is nothing has a
  sign in its place, under the pointer alone.
-->
<script lang="ts">
  import Shapes from '@lucide/svelte/icons/shapes';
  import type { Is } from '$lib/document/divisions';
  import { t } from '$lib/i18n';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { setAsItems } from './elements';
  import type { Project } from './model/project.svelte';

  interface Props {
    project: Project;
    id: string;
    /** What it is; nothing where it is nothing. */
    is: Is | null;
    /** Where it stands: at the end of a row, over a name in the text, or on a box of the diagram. */
    at: 'row' | 'name' | 'box';
    /** The document it is of, whose levels and parts are offered. */
    document?: string;
    /** The menu it opens, where that is of others than it alone. */
    menu?: () => MenuItem[];
  }

  let { project, id, is, at, document, menu }: Props = $props();

  function press(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    const items = menu?.() ?? setAsItems(project, [id], undefined, document);
    // Beside a row, so that those it stands among are seen.
    const side = at === 'row' ? 'right' : 'bottom';
    openMenu(event.currentTarget as HTMLElement, items, { side });
  }
  /** What it stands on is not pressed with it, nor does it take the focus from a text. */
  const alone = (event: Event) => {
    event.stopPropagation();
    if (event.type === 'mousedown') event.preventDefault();
  };
</script>

<!-- No button of its own: in the outline it stands within one. The keys open the same menu from the row. -->
<span
  class="is at-{at}"
  class:said={is?.said}
  class:nothing={!is}
  role="button"
  tabindex="-1"
  aria-haspopup="menu"
  aria-label={t(is ? 'kinds-what-it-is' : 'kinds-what-it-is-nothing', {
    name: project.node(id)?.title || t('project-untitled'),
    part: is?.word ?? '',
  })}
  title={is ? undefined : t('project-set-as')}
  data-what-it-is={is?.word ?? ''}
  data-is={is?.id ?? ''}
  data-set-by-hand={is?.said ? '' : undefined}
  onclick={press}
  onkeydown={(event) => (event.key === 'Enter' || event.key === ' ') && press(event)}
  onpointerdown={alone}
  onmousedown={alone}
  ondblclick={alone}
>
  {#if is}
    <span class="word">{is.word}</span>
  {:else}
    <Shapes size={12} />
  {/if}
</span>

<style>
  .is {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 4px;
    max-width: 45%;
    padding: 0 4px;
    border-radius: var(--radius-s);
    color: var(--ink-4);
    font-family: var(--font-ui);
    font-size: 10.5px;
    font-style: normal;
    font-weight: 400;
    line-height: 16px;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
  }
  /* Set by hand: green, with some of the ink in it, so that it is read in the light and the dark. */
  .said {
    color: color-mix(in srgb, var(--accent) 80%, var(--ink));
    font-weight: 500;
  }
  .is:hover {
    background: var(--paper-raised);
    color: var(--ink);
  }
  .word {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nothing {
    opacity: 0;
  }
  .nothing:hover,
  :global(.row:hover) > .nothing,
  :global(.row:focus-visible) > .nothing,
  :global(.outline button:hover) > .nothing,
  :global(.outline button:focus-visible) > .nothing,
  :global(.heading:hover) > .nothing,
  :global(.node:hover) > .nothing,
  :global(.node.selected) > .nothing {
    opacity: 1;
  }

  /* Over a name in the text: what was said has a line, as what else is said there; the rest stands in
     the room before the name, so that nothing moves as the pages are opened. */
  .at-name {
    max-width: 100%;
    margin: 0 6px 0 -4px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .at-name.said {
    font-weight: 600;
  }
  .at-name:not(.said) {
    position: absolute;
    bottom: 100%;
    left: 0;
    margin-right: 0;
  }
  .at-name:hover {
    background: var(--paper-hover);
  }
  /* On the upper edge of a box of the diagram, whose size it leaves as it is. */
  .at-box {
    position: absolute;
    top: -8px;
    left: 12px;
    max-width: calc(100% - 24px);
    padding: 0 4px;
    background: var(--paper-raised);
    font-size: 9px;
    line-height: 13px;
  }
</style>
