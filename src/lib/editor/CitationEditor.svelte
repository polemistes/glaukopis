<script lang="ts">
  import Copy from '@lucide/svelte/icons/copy';
  import Plus from '@lucide/svelte/icons/plus';
  import Scissors from '@lucide/svelte/icons/scissors';
  import Trash2 from '@lucide/svelte/icons/trash-2';
  import { t } from '$lib/i18n';
  import { editReference } from '$lib/references/references.svelte';
  import Popover from '$lib/ui/Popover.svelte';
  import CitationItem from './CitationItem.svelte';
  import type { CiteItem, CiteMode } from '$lib/api/text';
  import { editorUi, type CitationRequest } from './base/ui.svelte';

  interface Props {
    request: CitationRequest;
    oncite: (id: string) => void;
    onclose: () => void;
  }

  let { request, oncite, onclose }: Props = $props();

  // svelte-ignore state_referenced_locally
  let items = $state<CiteItem[]>(structuredClone($state.snapshot(request.items) as CiteItem[]));
  // svelte-ignore state_referenced_locally
  let mode = $state<CiteMode>(request.mode);
  let root = $state<HTMLDivElement>();
  let adding = $state(false);
  let waiting = $state(false);

  /** Says the citation as it is now to what it stands in, and gives it back as it was said. */
  function commit(): CiteItem[] {
    const clean = $state.snapshot(items).map((i) => {
      const out: CiteItem = { id: i.id };
      if (i.locator?.trim()) out.locator = i.locator.trim();
      if (i.label && i.label !== 'page' && out.locator) out.label = i.label;
      if (i.prefix?.trim()) out.prefix = i.prefix.trim();
      if (i.suffix?.trim()) out.suffix = i.suffix.trim();
      if (i.suppressAuthor) out.suppressAuthor = true;
      return out;
    });
    request.onchange(clean, mode);
    return clean;
  }

  $effect(() => {
    const index = request.focus;
    if (index !== undefined && root) {
      root.querySelector<HTMLInputElement>(`[data-item="${index}"] .locator input`)?.focus();
    }
  });

  function remove(i: number) {
    items.splice(i, 1);
    commit();
    if (!items.length) onclose();
  }

  function add(event: MouseEvent) {
    adding = true;
    editorUi.pick({
      anchor: (event.currentTarget as HTMLElement).getBoundingClientRect(),
      exclude: items.map((i) => i.id),
      purpose: t('editor-citation-add-purpose'),
      onpick: (id) => {
        editorUi.closePicker(false);
        adding = false;
        items.push({ id });
        oncite(id);
        commit();
        queueMicrotask(() =>
          root
            ?.querySelector<HTMLInputElement>(`[data-item="${items.length - 1}"] .locator input`)
            ?.focus(),
        );
      },
      oncancel: () => (adding = false),
    });
  }

  async function edit(id: string) {
    waiting = true;
    await editReference(id);
    waiting = false;
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault();
      onclose();
    }
  }
</script>

<Popover
  open={!adding && !waiting}
  anchor={request.anchor}
  side="bottom"
  align="start"
  gap={8}
  width={480}
  label={t('editor-citation')}
  {onclose}
>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="editor" bind:this={root} {onkeydown}>
    <!-- Keyed by place, not by the reference: one work may be cited twice
         in a citation, at two places in it ("Nagy 1979, 12; Nagy 1979, 30"),
         and a key met twice throws. Items are only ever taken out or added
         at the end, and each shows its item and nothing of its own. -->
    {#each items as item, i (i)}
      <CitationItem
        reference={item.id}
        bind:said={items[i]}
        {mode}
        index={i}
        onchange={commit}
        onremove={() => remove(i)}
        onedit={edit}
      />
    {/each}

    <div class="foot">
      <button type="button" onclick={add}><Plus size={14} /> {t('editor-citation-add')}</button>
      {#if request.onsplit && (items.length > 1 || items.some((i) => i.prefix?.trim() || i.suffix?.trim()))}
        <button
          type="button"
          data-citation-split
          title={t('editor-citation-split-hint')}
          onclick={() => {
            commit();
            request.onsplit?.();
            onclose();
          }}><Scissors size={14} /> {t('editor-citation-split')}</button
        >
      {/if}
      {#if request.oncopy}
        <button type="button" data-citation-copy onclick={() => request.oncopy?.(commit(), mode)}
          ><Copy size={14} /> {t('editor-citation-copy')}</button
        >
      {/if}
      <label class="check inline">
        <input
          type="checkbox"
          checked={mode === 'intext'}
          onchange={(e) => {
            mode = e.currentTarget.checked ? 'intext' : 'normal';
            commit();
          }}
        />
        {t('editor-citation-in-text')}
      </label>
      <button
        type="button"
        class="danger"
        onclick={() => {
          items = [];
          commit();
          onclose();
        }}
      >
        <Trash2 size={14} />
        {t('editor-citation-remove')}
      </button>
    </div>
  </div>
</Popover>

<style>
  .editor {
    display: flex;
    flex-direction: column;
  }
  .check {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: var(--text-sm);
    color: var(--ink-2);
    cursor: pointer;
  }
  .check.inline {
    margin: 0 auto 0 8px;
  }
  .check input {
    accent-color: var(--accent);
    margin: 0;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    padding: 6px;
    background: var(--paper);
  }
  .foot button {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    white-space: nowrap;
    padding: 0 9px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .foot button:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  /* At the right, on the line of the others or, where they fill it, on a line of its own. */
  .foot .danger {
    margin-left: auto;
  }
  .foot .danger:hover {
    background: var(--danger-soft);
    color: var(--danger);
  }
</style>
