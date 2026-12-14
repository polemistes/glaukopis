<!--
  What a document has of its type, as it stands, under the type in use in the
  tab Document type: how many of each division it comes to, and the parts that
  the type lists, in its order, each with a check where the document has it,
  else with Add, which puts it where the type has it, as a step of undo of its
  own.
-->
<script lang="ts">
  import Check from '@lucide/svelte/icons/check';
  import { tick } from 'svelte';
  import type { Template } from '$lib/api/templates';
  import { numbering } from '$lib/figures/numbering.svelte';
  import { t } from '$lib/i18n';
  import { addPartOfType } from '$lib/project/adding-parts';
  import type { Project } from '$lib/project/model/project.svelte';
  import { comesTo, comesToWords } from './comes-to';
  import { partsOfType } from './stands';

  interface Props {
    project: Project;
    /** The element whose document it is. */
    at: string;
    /** The type, as the document holds it. */
    type: Template;
  }

  let { project, at, type }: Props = $props();

  const parts = $derived(partsOfType(project, at, type));
  const language = $derived(project.documentOf(at).settings.language);
  const divisions = $derived(comesTo(project, at, numbering.of(project, at)));
  const comes = $derived(
    (divisions ?? []).map((division) => comesToWords(division, language)).join(' · '),
  );

  let list = $state<HTMLElement>();

  async function add(part: string) {
    const nth = parts.findIndex((one) => one.part.id === part);
    addPartOfType(project, at, type, part);
    // Its button is gone: the keys go on from the next.
    await tick();
    const left = Array.from(list?.querySelectorAll('button') ?? []);
    const next = left.find((button) => Number(button.dataset.nth) > nth) ?? left[0];
    next?.focus({ preventScroll: true });
  }
</script>

<div class="in-document">
  {#if divisions?.length !== 0}
    <p data-comes-to>{comes || '\u00a0'}</p>
  {/if}
  {#if parts.length}
    <ul bind:this={list}>
      {#each parts as { part, there }, nth (part.id)}
        <li class:there data-part={part.id}>
          <span class="mark"
            >{#if there}<Check
                size={13}
                role="img"
                aria-label={t('chooser-part-there')}
              />{/if}</span
          >
          <span class="name">{part.label()}</span>
          {#if !there}
            <button
              type="button"
              data-nth={nth}
              aria-label={t('chooser-part-add.label', { part: part.label() })}
              onclick={(e) => {
                // The second click of two on a type, which has come to lie under it.
                if (e.detail < 2) void add(part.id);
              }}>{t('chooser-part-add')}</button
            >
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .in-document {
    padding: 2px 10px 10px;
    font-size: var(--text-sm);
    line-height: 1.4;
    color: var(--ink-2);
  }
  p {
    margin: 0 0 6px;
  }
  /* In two columns, read down: the order is that of the type. */
  ul {
    columns: 2;
    column-gap: 28px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    break-inside: avoid;
  }
  li.there {
    color: var(--ink-3);
  }
  .mark {
    display: inline-flex;
    flex: none;
    width: 13px;
  }
  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  button {
    flex: none;
    height: 20px;
    padding: 0 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper);
    color: var(--ink-2);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  button:hover {
    border-color: var(--accent);
    color: var(--accent-strong);
  }
</style>
