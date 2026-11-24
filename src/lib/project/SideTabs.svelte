<!--
  The head of the document pane: what it can show, as tabs. The references,
  the images, the comments, the citations that were found, the history, the
  changes and the chat have the one place, and are one at a time. A tab may
  carry a count, as of the citations that are left to go through, and may be
  left out, as the chat of a project that has none. The pane puts its own
  tools, and the way to close it, after these. The tab chosen says its name
  while there is room for it; in a pane too narrow for all the tabs with a
  name among them, it is told by its tooltip as the others are, so that
  every tab stays within the pane.
-->
<script lang="ts">
  import BookMarked from '@lucide/svelte/icons/book-marked';
  import FileDiff from '@lucide/svelte/icons/file-diff';
  import HistoryIcon from '@lucide/svelte/icons/history';
  import Images from '@lucide/svelte/icons/images';
  import Notebook from '@lucide/svelte/icons/notebook';
  import MessageSquare from '@lucide/svelte/icons/message-square';
  import MessagesSquare from '@lucide/svelte/icons/messages-square';
  import TextSearch from '@lucide/svelte/icons/text-search';
  import { tick, untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { keysFor } from '$lib/shell/keys.svelte';
  import { tooltip } from '$lib/ui/tooltip';
  import type { DocumentTab } from './sides.svelte';

  interface Props {
    current: DocumentTab;
    onpick: (kind: DocumentTab) => void;
    /** What a tab counts, where it counts anything: shown beside it. */
    counts?: Partial<Record<DocumentTab, number>>;
    /** The tabs that are not there now. */
    without?: DocumentTab[];
  }

  let { current, onpick, counts = {}, without = [] }: Props = $props();

  const all = $derived([
    {
      kind: 'references' as const,
      label: t('project-references'),
      icon: BookMarked,
      shortcut: keysFor('side-references'),
    },
    {
      kind: 'images' as const,
      label: t('project-pictures'),
      icon: Images,
      shortcut: keysFor('side-pictures'),
    },
    // The snippets of the notebook (record 0101): no key of their own, the palette finds them.
    {
      kind: 'notes' as const,
      label: t('notebook-notes'),
      icon: Notebook,
      shortcut: keysFor('side-notes'),
    },
    {
      kind: 'comments' as const,
      label: t('comments-title'),
      icon: MessageSquare,
      shortcut: keysFor('side-comments'),
    },
    {
      kind: 'found' as const,
      label: t('found-tab'),
      icon: TextSearch,
      shortcut: keysFor('side-found'),
    },
    {
      kind: 'history' as const,
      label: t('history-title'),
      icon: HistoryIcon,
      shortcut: keysFor('side-history'),
    },
    {
      kind: 'changes' as const,
      label: t('review-title'),
      icon: FileDiff,
      shortcut: keysFor('side-changes'),
    },
    {
      kind: 'chat' as const,
      label: t('chat-title'),
      icon: MessagesSquare,
      shortcut: keysFor('side-chat'),
    },
  ]);
  const kinds = $derived(all.filter((k) => !without.includes(k.kind)));

  // ---- room for the name of the tab chosen ----
  let tabs = $state<HTMLDivElement>();
  /** Whether the tabs do not fit with the name of the one chosen: it is then left out. */
  let narrow = $state(false);
  /** How wide the tabs are with the name: the room they need to show it again. */
  let needed = 0;

  /** Leaves the name out where the tabs go past their room, and shows it again once they have it. */
  function fit() {
    if (!tabs) return;
    if (!narrow) {
      if (tabs.scrollWidth > tabs.clientWidth + 1) {
        needed = tabs.scrollWidth;
        narrow = true;
      }
    } else if (tabs.clientWidth >= needed) narrow = false;
  }

  // The room changes with the pane; what is needed, with the tabs there are,
  // the one chosen, what they count and the language: measured anew then,
  // with the name shown.
  $effect(() => {
    if (!tabs || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(fit);
    observer.observe(tabs);
    return () => observer.disconnect();
  });
  $effect(() => {
    void kinds;
    void current;
    void Object.values(counts).join();
    untrack(() => {
      narrow = false;
      void tick().then(fit);
    });
  });

  function onkeydown(event: KeyboardEvent) {
    const i = kinds.findIndex((k) => k.kind === current);
    const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    event.preventDefault();
    const next = kinds[(i + by + kinds.length) % kinds.length];
    onpick(next.kind);
    requestAnimationFrame(() =>
      (event.currentTarget as HTMLElement | null)
        ?.querySelector<HTMLElement>(`[data-kind="${next.kind}"]`)
        ?.focus(),
    );
  }
</script>

<!-- svelte-ignore a11y_interactive_supports_focus -->
<div
  class="side-tabs"
  role="tablist"
  aria-label={t('project-side-tabs')}
  bind:this={tabs}
  {onkeydown}
>
  {#each kinds as k (k.kind)}
    {@const Icon = k.icon}
    {@const chosen = k.kind === current}
    <button
      type="button"
      role="tab"
      data-kind={k.kind}
      aria-selected={chosen}
      aria-label={k.label}
      tabindex={chosen ? 0 : -1}
      class:chosen
      use:tooltip={chosen && !narrow ? null : { text: k.label, shortcut: k.shortcut }}
      onclick={() => onpick(k.kind)}
    >
      <Icon size={15} />
      {#if chosen && !narrow}<span class="label">{k.label}</span>{/if}
      {#if counts[k.kind]}<span class="count">{counts[k.kind]}</span>{/if}
    </button>
  {/each}
</div>

<style>
  /* The tabs take the room there is, so that what the pane puts after them
     stands at the right, and so that their room can be measured. */
  .side-tabs {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }
  button {
    flex: none;
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 7px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    cursor: pointer;
  }
  button:hover {
    background: var(--paper-hover);
    color: var(--ink-2);
  }
  button.chosen {
    padding-right: 10px;
    background: var(--accent-soft);
    color: var(--accent-strong);
  }
  .label {
    font-size: var(--text-md);
    font-weight: 600;
    white-space: nowrap;
  }
  .count {
    min-width: 16px;
    padding: 0 4px;
    border-radius: 8px;
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: var(--text-xs);
    font-weight: 600;
    line-height: 16px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  button.chosen .count {
    background: var(--paper);
  }
</style>
