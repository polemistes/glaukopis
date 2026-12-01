<script lang="ts">
  /**
   * The tags, in the filter of the list (record 0159; they stood under the
   * boxes before, record 0103): each with how many snippets have it, as
   * words are sorted; a press turns one on and again off, and with more than
   * one on a snippet must have them all. The menu of a tag, by the right
   * button or its …, renames it in place, which makes it one with a tag of
   * the new name (asked first), or removes it from all snippets.
   */
  import { tick } from 'svelte';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Pencil from '@lucide/svelte/icons/pencil';
  import Tag from '@lucide/svelte/icons/tag';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { languages, t } from '$lib/i18n';
  import { confirm } from '$lib/ui/confirm.svelte';
  import { openContextMenu, openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { cleanTag } from './model/tags';
  import { renamedTag, toggledTag } from './page.svelte';
  import type { SnippetTree } from './tree/snippets.svelte';

  interface Props {
    notebook: SnippetTree;
    /** The tags that are on. */
    on: readonly string[];
    ontags: (tags: string[]) => void;
  }

  let { notebook, on, ontags }: Props = $props();

  const number = (n: number) => n.toLocaleString(languages.current);

  /** The tag being renamed in place. */
  let naming = $state<string | null>(null);
  let typed = $state('');
  let input = $state<HTMLInputElement>();

  async function rename(tag: string) {
    naming = tag;
    typed = tag;
    await tick();
    input?.focus();
    input?.select();
  }

  async function commit() {
    const from = naming;
    if (from === null) return;
    naming = null;
    const to = cleanTag(typed);
    if (!to || to === from) return;
    if (notebook.tags.some((x) => x.tag === to)) {
      const ok = await confirm({
        title: t('notebook-tag-merge-title', { from, to }),
        message: t('notebook-tag-merge-message', { from, to }),
        confirm: t('common-rename'),
      });
      if (!ok) return;
    }
    notebook.checkpoint();
    notebook.renameTag(from, to);
    notebook.checkpoint();
    ontags(renamedTag(on, from, to));
  }

  async function remove(tag: string, count: number) {
    const ok = await confirm({
      title: t('notebook-tag-remove-title', { tag }),
      message: t('notebook-tag-remove-message', { count }),
      confirm: t('notebook-tag-remove'),
      danger: true,
    });
    if (!ok) return;
    notebook.checkpoint();
    notebook.deleteTag(tag);
    notebook.checkpoint();
    ontags(on.filter((x) => x !== tag));
  }

  function items(tag: string, count: number): MenuItem[] {
    return [
      { label: t('common-rename'), icon: Pencil, shortcut: 'F2', action: () => void rename(tag) },
      {
        label: t('notebook-tag-remove'),
        icon: Trash2,
        danger: true,
        action: () => void remove(tag, count),
      },
    ];
  }
</script>

{#if notebook.tags.length}
  <section class="tags" data-tag-filter>
    <div class="overline">{t('notebook-tags')}</div>
    {#each notebook.tags as { tag, count } (tag)}
      {#if naming === tag}
        <div class="tag naming">
          <Tag size={14} strokeWidth={1.6} />
          <input
            bind:this={input}
            bind:value={typed}
            placeholder={t('notebook-tag-name')}
            aria-label={t('notebook-tag-name')}
            spellcheck="false"
            data-naming
            onblur={() => void commit()}
            onkeydown={(e) => {
              if (e.key === 'Enter') {
                // The key is taken whole: what it asks next, as whether two tags
                // are to be one, must not be answered by the same press of Enter.
                e.preventDefault();
                void commit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                naming = null;
              }
              e.stopPropagation();
            }}
          />
        </div>
      {:else}
        <div class="tag" class:on={on.includes(tag)}>
          <button
            type="button"
            class="press"
            aria-pressed={on.includes(tag)}
            data-tag-row={tag}
            onclick={() => ontags(toggledTag(on, tag))}
            oncontextmenu={(e) => openContextMenu(e, items(tag, count))}
            onkeydown={(e) => {
              if (e.key !== 'F2') return;
              e.preventDefault();
              void rename(tag);
            }}
          >
            <Tag size={14} strokeWidth={1.6} />
            <span class="name truncate">{tag}</span>
            <span class="count">{number(count)}</span>
          </button>
          <button
            type="button"
            class="more"
            aria-label={t('notebook-tag-menu', { tag })}
            onclick={(e) => openMenu(e.currentTarget, items(tag, count), { align: 'end' })}
          >
            <Ellipsis size={14} />
          </button>
        </div>
      {/if}
    {/each}
  </section>
{/if}

<style>
  .tags {
    display: flex;
    flex-direction: column;
    gap: 1px;
  }
  .overline {
    margin-bottom: 4px;
  }
  .tag {
    display: flex;
    align-items: center;
    height: 28px;
    border-radius: var(--radius-s);
    color: var(--ink-2);
  }
  .tag:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .tag.on {
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-weight: 500;
  }
  .press {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 7px;
    height: 100%;
    padding: 0 4px 0 6px;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .name {
    flex: 1;
    min-width: 0;
  }
  .count {
    font-size: var(--text-xs);
    color: var(--ink-4);
    font-variant-numeric: tabular-nums;
  }
  .on .count {
    color: var(--accent);
  }
  .more {
    display: inline-flex;
    flex: none;
    padding: 3px;
    margin-right: 2px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-4);
    cursor: pointer;
    opacity: 0;
  }
  .tag:hover .more,
  .tag:focus-within .more {
    opacity: 1;
  }
  .more:hover {
    background: var(--paper-raised);
    color: var(--ink);
  }
  .naming {
    gap: 7px;
    padding: 0 6px;
    background: var(--paper-raised);
    box-shadow: inset 0 0 0 1.5px var(--accent);
  }
  .naming input {
    flex: 1;
    min-width: 0;
    border: none;
    background: transparent;
    outline: none;
    color: var(--ink);
    font: inherit;
  }
</style>
