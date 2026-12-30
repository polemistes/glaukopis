<script lang="ts">
  /**
   * The kind of the paragraph that the cursor is in, or of those that are selected, and the menu in
   * which they are given another (`kind-menu.ts`). It is the same wherever it stands: in the row of
   * tools over a text, and beside the pages as the field of a row there.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import Pilcrow from '@lucide/svelte/icons/pilcrow';
  import { t } from '$lib/i18n';
  import { ordinaryIn } from '$lib/project/model/families';
  import type { Project } from '$lib/project/model/project.svelte';
  import { openMenu } from '$lib/ui/menu.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import { kindOf, kindsIn } from './base/commands';
  import type { ActiveSelection } from './base/ui.svelte';
  import { iconOf, kindsFor, nameOf, paragraphKinds } from './kind-menu';

  interface Props {
    project: Project | null;
    /** The element whose document says which kinds stand in the menu, and the key of each. */
    element: string | null;
    /** Where the paragraphs are selected, or the cursor is in one: another as that changes. Nothing where there is none to give a kind. */
    selection: Pick<ActiveSelection, 'view'> | null;
    /** The icon of the kind in the place of its name. */
    little?: boolean;
    /** Pressed by a finger: larger, and the text keeps the cursor while the menu is open. */
    finger?: boolean;
    /** It is the field of a row, which names it, as what is chosen in one is. */
    field?: boolean;
  }

  let {
    project,
    element,
    selection,
    little = false,
    finger = false,
    field = false,
  }: Props = $props();

  /** The id of the kind of paragraph the cursor is in, or that the selection begins in. */
  const kind = $derived(
    selection ? kindOf(selection.view.state) : ordinaryIn(kindsFor(project, element)),
  );
  /** Whether the selection runs over paragraphs of more kinds than one. */
  const mixed = $derived(selection ? kindsIn(selection.view.state).length > 1 : false);
  /** What the kind is called in the document of the element; or "Mixed". */
  const name = $derived(mixed ? t('editor-kinds-mixed') : nameOf(project, kind, element));
  const now = $derived(t('editor-paragraph-kind-now', { kind: name }));

  function open(event: MouseEvent) {
    // The text loses the cursor while the menu is open: what it was is kept.
    if (!selection) return;
    const items = paragraphKinds(project, element, selection.view);
    openMenu(event.currentTarget as HTMLElement, items, { align: 'start', keepFocus: finger });
  }
</script>

<button
  type="button"
  class="kind"
  class:little
  class:finger
  class:field
  disabled={!selection}
  data-paragraph-kind
  aria-label={now}
  use:tooltip={{ text: field ? '' : little ? now : t('editor-paragraph-kind'), side: 'bottom' }}
  onclick={open}
>
  {#if little}
    {@const Icon = mixed ? Pilcrow : iconOf(kind, kindsFor(project, element))}
    <Icon size={finger ? 20 : 15} />
  {:else}
    <span class="truncate">{name}</span>
  {/if}
  <ChevronDown size={field ? 14 : 13} />
</button>

<style>
  .kind {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    gap: 5px;
    width: 112px;
    min-width: 26px;
    height: 26px;
    padding: 0 5px 0 8px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: 500;
    cursor: pointer;
    transition:
      background var(--fast) var(--ease),
      color var(--fast) var(--ease),
      opacity var(--fast) var(--ease);
  }
  @media (hover: hover) {
    .kind:hover:not(:disabled) {
      background: var(--paper-hover);
      color: var(--ink);
    }
  }
  .kind:disabled {
    opacity: 0.38;
    cursor: default;
  }
  .kind.little {
    justify-content: center;
    width: auto;
    gap: 1px;
    padding: 0 3px 0 5px;
  }
  .kind.finger {
    flex: none;
    min-width: 40px;
    height: 40px;
    padding: 0 2px 0 4px;
  }
  /* As the fields beside it are. */
  .kind.field {
    width: 100%;
    /* Beside its name, however long that of the kind is. */
    max-width: 180px;
    padding: 0 8px 0 9px;
    border: 1px solid var(--line-strong);
    background: var(--paper-raised);
    font-weight: inherit;
    font-size: var(--text-sm);
  }
  .kind.field:focus-visible {
    outline: none;
    border-color: var(--accent);
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .kind.field > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
</style>
