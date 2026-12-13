<script lang="ts">
  /**
   * Things that the document has by their names, its colours or its fonts: a
   * row for each, with its name and the field it is said in. One is added with
   * a name of the writer's, and those that are the writer's are taken away.
   */
  import X from '@lucide/svelte/icons/x';
  import { tick, type Snippet } from 'svelte';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Add from './Add.svelte';
  import { nameSaid, nameTold } from './names';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    names: readonly string[];
    /** Those of them that can be taken away. */
    own: readonly string[];
    add: string;
    onadd: (name: string) => void;
    onremove: (name: string) => void;
    /** The field of one, with the name it is told by. */
    field: Snippet<[name: string, told: string]>;
  }

  let { label, names, own, add, onadd, onremove, field }: Props = $props();

  let adding = $state(false);
  let el = $state<HTMLInputElement>();
  let button = $state<HTMLButtonElement>();

  function begin() {
    adding = true;
    void tick().then(() => el?.focus());
  }
  /** No name is written any more. The keys stay at the list, where they have not gone elsewhere. */
  function end() {
    const here = document.activeElement === el;
    adding = false;
    if (here) void tick().then(() => button?.focus());
  }
  function onsay(written: string): boolean {
    if (!adding) return true;
    const name = nameSaid(written);
    const taken = names.some(
      (of) => of === name || nameTold(of).toLocaleLowerCase() === name?.toLocaleLowerCase(),
    );
    if (!name || taken) return false;
    onadd(name);
    end();
    return true;
  }
</script>

<div class="named" role="group" aria-label={label}>
  {#each names as name (name)}
    <div class="row" data-name={name}>
      <span class="name">{nameTold(name)}</span>
      {@render field(name, nameTold(name))}
      {#if own.includes(name)}
        <IconButton
          label={t('dials-remove', { name: nameTold(name) })}
          size="sm"
          onclick={() => onremove(name)}
        >
          <X size={14} />
        </IconButton>
      {/if}
    </div>
  {/each}
  {#if adding}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="row"
      onkeydowncapture={(event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        end();
      }}
      onfocusout={end}
    >
      <Written
        bind:el
        label={t('dials-name')}
        told=""
        placeholder={t('dials-name')}
        align="start"
        wide
        {onsay}
      />
    </div>
  {:else}
    <Add bind:el={button} label={add} onclick={begin} />
  {/if}
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 34px;
    border-bottom: 1px solid var(--line);
  }
  .name {
    flex: none;
    max-width: 45%;
    margin-right: auto;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
