<script lang="ts">
  /**
   * The head of a card on a surface of cards
   * (`docs/plans/the-inbox-and-surfaces.md`, stage 2): the arrow that expands
   * the card or collapses it, where it has more to show; its name, which two
   * presses on it or F2 change where it stands; and, of one with elements
   * under it, how many. A card is dragged by its head; the arrow and the
   * field of the name keep their presses to themselves.
   */
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { t } from '$lib/i18n';

  interface Props {
    name: string;
    /** Whether the card has more to show than it shows collapsed: it has the arrow. */
    expandable?: boolean;
    expanded?: boolean;
    /** How many elements stand under it, at every depth. */
    count?: number;
    /** Its name is being written. */
    renaming?: boolean;
    ontoggle?: () => void;
    /** Two presses on the name: it is to be written. */
    onname?: () => void;
    /** The name as it was written; none where the writing was given up. */
    onrenamed?: (name: string | null) => void;
  }

  let {
    name,
    expandable = false,
    expanded = false,
    count = 0,
    renaming = false,
    ontoggle,
    onname,
    onrenamed,
  }: Props = $props();

  /** Whether the name written was told already: Enter is followed by the field losing the cursor. */
  let told = false;
  function done(value: string | null) {
    if (told) return;
    told = true;
    onrenamed?.(value);
  }

  /** The field has the cursor as it comes, with all of the name marked. */
  function begin(node: HTMLInputElement) {
    told = false;
    node.focus({ preventScroll: true });
    node.select();
  }
</script>

<div class="head" data-card-head>
  {#if expandable}
    <button
      type="button"
      class="arrow"
      tabindex="-1"
      title={expanded ? t('surface-collapse') : t('surface-expand')}
      aria-label={expanded ? t('surface-collapse') : t('surface-expand')}
      aria-expanded={expanded}
      data-card-arrow
      onpointerdown={(e) => e.stopPropagation()}
      ondblclick={(e) => e.stopPropagation()}
      onclick={(e) => {
        e.stopPropagation();
        ontoggle?.();
      }}
    >
      {#if expanded}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
    </button>
  {/if}
  {#if renaming}
    <input
      class="field"
      type="text"
      value={name}
      placeholder={t('project-untitled')}
      aria-label={t('common-rename')}
      data-card-name-field
      use:begin
      onpointerdown={(e) => e.stopPropagation()}
      ondblclick={(e) => e.stopPropagation()}
      onkeydown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') done(e.currentTarget.value);
        else if (e.key === 'Escape') done(null);
      }}
      onblur={(e) => done(e.currentTarget.value)}
    />
  {:else}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <span
      class="name"
      class:unnamed={!name}
      data-card-name
      ondblclick={(e) => {
        e.stopPropagation();
        onname?.();
      }}>{name || t('project-untitled')}</span
    >
  {/if}
  {#if count > 0}
    <span class="count" title={t('surface-holds', { count })} data-card-count>{count}</span>
  {/if}
</div>

<style>
  .head {
    flex: none;
    display: flex;
    align-items: center;
    gap: 2px;
    height: var(--head-high, 28px);
    box-sizing: border-box;
    padding: 0 8px 0 4px;
    user-select: none;
  }
  .arrow {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    padding: 0;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .arrow:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .name {
    flex: 1;
    min-width: 0;
    align-self: stretch;
    padding-left: 4px;
    line-height: var(--head-high, 28px);
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .unnamed {
    color: var(--ink-4);
    font-style: italic;
    font-weight: 400;
  }
  .field {
    flex: 1;
    min-width: 0;
    height: 22px;
    box-sizing: border-box;
    margin-left: 2px;
    padding: 0 4px;
    border: 1px solid var(--accent);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-weight: 600;
    outline: none;
  }
  .count {
    flex: none;
    min-width: 18px;
    box-sizing: border-box;
    padding: 0 6px;
    border-radius: 9px;
    background: var(--paper-sunken, var(--paper-hover));
    color: var(--ink-3);
    font-size: 11px;
    line-height: 18px;
    text-align: center;
  }
</style>
