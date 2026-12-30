<script lang="ts">
  /**
   * *Styles* in the panel beside the pages, of what is typeset: which kind the ordinary paragraph is of, and every style
   * of the design, by what it is called (`styles.ts`). Pressed, one is taken, and the panel has all that can be said of it. *New style…* makes
   * one, which is as the running text until something is said of it.
   */
  import { tick } from 'svelte';
  import type { KindOf } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { sayOrdinary } from '$lib/document/kinds-said';
  import { kindName } from '$lib/editor/base/kinds';
  import { kindsAt } from '$lib/project/model/document-kinds';
  import { isOfWords, ordinaryIn, pointOf } from '$lib/project/model/families';
  import type { Project } from '$lib/project/model/project.svelte';
  import Select from '$lib/ui/Select.svelte';
  import { newStyle } from '../boxes/contained';
  import Add from '../fields/Add.svelte';
  import Written from '../fields/Written.svelte';
  import Field from '../panel/Field.svelte';
  import { stylesOf } from './styles';

  interface Props {
    project: Project;
    at: string;
    /** Makes a change that is one step of undo. */
    change: (what: () => void) => void;
    onlook: (kind: KindOf) => void;
  }

  let { project, at, change, onlook }: Props = $props();

  const styles = $derived(stylesOf(project, at));
  const own = $derived(kindsAt(project, at));
  /** The kinds that the ordinary paragraph can be of: those of paragraphs, but no point of a list. */
  const ordinary = $derived(
    [...new Set([ordinaryIn(own), ...own.map(({ id }) => id)])]
      .filter((id) => !isOfWords(id, own) && !pointOf(id, own))
      .map((id) => ({ value: id, label: kindName(id, own) })),
  );
  let naming = $state(false);
  let field = $state<HTMLInputElement>();

  async function name() {
    naming = true;
    await tick();
    field?.focus();
  }

  function make(written: string): boolean {
    if (!naming || !written.trim()) return !naming;
    let made: string | null = null;
    change(() => (made = newStyle(project, at, written)));
    naming = false;
    if (made) onlook({ id: made, family: 'paragraph' });
    return true;
  }
</script>

<Field name={t('pages-ordinary')} row="ordinary">
  <Select
    ariaLabel={t('pages-ordinary')}
    size="sm"
    value={ordinaryIn(own)}
    options={ordinary}
    onchange={(kind) => change(() => sayOrdinary(project, at, kind))}
  />
</Field>
<ul>
  {#each styles as { kind, label } (kind.id)}
    <li>
      <button type="button" data-style-look={kind.id} onclick={() => onlook(kind)}>{label}</button>
    </li>
  {/each}
</ul>
{#if naming}
  <Written
    bind:el={field}
    label={t('pages-style-new-name')}
    placeholder={t('pages-style-new-name')}
    told=""
    align="start"
    wide
    onsay={make}
  />
{:else}
  <Add label={t('pages-style-new')} onclick={() => void name()} />
{/if}

<style>
  ul {
    max-height: 340px;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    list-style: none;
  }
  button {
    width: 100%;
    padding: 5px 6px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    text-overflow: ellipsis;
    white-space: nowrap;
    cursor: pointer;
  }
  button:hover,
  button:focus-visible {
    background: var(--paper-hover);
    outline: none;
  }
</style>
