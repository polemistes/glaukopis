<script lang="ts">
  /**
   * The numberings of an element, among its settings: its own, those that reach it from an element over it, and those of
   * the document type, each of which can be turned off here. One of its own is opened by its name, where it is changed,
   * and so is one of the type in the element that has it. Each change holds at once, and is a step of undo of its own.
   */
  import ArrowDown from '@lucide/svelte/icons/arrow-down';
  import ArrowUp from '@lucide/svelte/icons/arrow-up';
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Ellipsis from '@lucide/svelte/icons/ellipsis';
  import Plus from '@lucide/svelte/icons/plus';
  import X from '@lucide/svelte/icons/x';
  import { tick } from 'svelte';
  import { typesetAt } from '$lib/document/documents.svelte';
  import { t } from '$lib/i18n';
  import type { Project } from '$lib/project/model/project.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import { openMenu, type MenuItem } from '$lib/ui/menu.svelte';
  import { newId } from '$lib/util/id';
  import { belongsOf, changeReached, reachingAt, step } from './changing';
  import { listedAt, toldOf, type ListedNumbering } from './listed';
  import { namesOf } from './names';
  import NumberingSettings from './NumberingSettings.svelte';
  import { asInType, isOtherwise } from './of-type';
  import { nameSet, savedMenu, type SetNamed } from './saved-menu';
  import SetNaming from './SetNaming.svelte';

  interface Props {
    project: Project;
    /** The element whose numberings they are. */
    element: string;
  }

  let { project, element }: Props = $props();

  /** The document that it is in. */
  const at = $derived(typesetAt(project, element));
  const listed = $derived(listedAt(project, at, element));
  const reaching = $derived(reachingAt(project, at, element).map(({ of }) => of));
  const names = $derived(namesOf(reaching));
  const own = $derived(project.node(element)?.numberings ?? []);

  /** The one that is open, by its id; and whether all its settings are seen, which holds for the next that is opened too. */
  let opened = $state<string | null>(null);
  let more = $state(false);
  /** What a name is asked for, of what is saved. */
  let naming = $state.raw<SetNamed | null>(null);

  /** What an element over this one has is changed there, and what the type has in the element that is typeset. */
  const canOpen = (one: ListedNumbering) =>
    one.at === element || (one.at === null && element === at);

  function add() {
    const id = newId();
    step(project, () => project.addNumbering(element, { numbers: 'lines' }, id));
    opened = id;
  }

  /** Puts one before the one over it, or after the one under it. */
  function move(id: string, way: -1 | 1) {
    const ids = own.map((of) => of.id);
    const from = ids.indexOf(id);
    ids.splice(from, 1);
    ids.splice(from + way, 0, id);
    step(project, () => project.orderNumberings(element, ids));
  }

  function menuOf(id: string): MenuItem[] {
    const nth = own.findIndex((of) => of.id === id);
    return [
      ...(own.length > 1
        ? [
            {
              label: t('numberings-up'),
              icon: ArrowUp,
              disabled: nth === 0,
              action: () => move(id, -1),
            },
            {
              label: t('numberings-down'),
              icon: ArrowDown,
              disabled: nth === own.length - 1,
              action: () => move(id, 1),
            },
          ]
        : []),
      { kind: 'separator' },
      {
        label: t('common-remove'),
        icon: X,
        action: () => step(project, () => project.removeNumbering(element, id)),
      },
    ];
  }
</script>

{#snippet row(one: ListedNumbering)}
  {@const { id } = one.of}
  {@const isOpen = opened === id && canOpen(one)}
  <li class:off={one.off} data-numbering={id}>
    <div class="head">
      <input
        type="checkbox"
        aria-label={names.get(id)}
        checked={!one.off}
        disabled={one.offOver}
        onchange={(event) => {
          const box = event.currentTarget;
          step(project, () => project.turnNumbering(element, id, box.checked));
          // Where it is off over this element too it is off still, and nothing else would show it so.
          void tick().then(() => (box.checked = !one.off));
        }}
      />
      {#if canOpen(one)}
        <button
          type="button"
          class="name"
          aria-expanded={isOpen}
          data-numbering-open
          onclick={() => (opened = isOpen ? null : id)}
        >
          {#if isOpen}<ChevronDown size={14} />{:else}<ChevronRight size={14} />{/if}
          <span>{names.get(id)}</span>
          <small>{toldOf(one.of)}</small>
        </button>
      {:else}
        <span class="name">
          <span>{names.get(id)}</span>
          <small>{toldOf(one.of)}</small>
        </span>
      {/if}
      {#if one.at === element}
        <IconButton
          label={t('numberings-menu', { name: names.get(id)! })}
          size="sm"
          data-numbering-menu
          onclick={(event) =>
            openMenu(event.currentTarget as HTMLElement, menuOf(id), { align: 'end' })}
          ><Ellipsis size={14} /></IconButton
        >
      {/if}
    </div>
    {#if isOpen}
      <div class="opened">
        <NumberingSettings
          {project}
          {at}
          of={one.of}
          {reaching}
          belongs={belongsOf(project, element, one)}
          change={(change) => changeReached(project, at, one, change)}
          bind:more
        />
        {#if one.at === null && isOtherwise(project, at, id)}
          <button
            type="button"
            class="link"
            data-numbering-as-type
            onclick={() => step(project, () => asInType(project, at, id))}
            >{t('numberings-as-type')}</button
          >
        {/if}
      </div>
    {/if}
  </li>
{/snippet}

<div class="numberings" data-numberings>
  {#each listed as { from, heading, numberings } (from)}
    {#if heading}<h4 data-numberings-from={from ?? 'type'}>{heading}</h4>{/if}
    {#if numberings.length}
      <ul>
        {#each numberings as one (one.of.id)}{@render row(one)}{/each}
      </ul>
    {/if}
    {#if from === element}
      <div class="tools">
        <button type="button" class="add" data-numbering-new onclick={add}
          ><Plus size={12} />{t('numberings-add')}</button
        >
        <button
          type="button"
          class="add"
          aria-haspopup="menu"
          data-numberings-saved
          onclick={(event) =>
            openMenu(
              event.currentTarget,
              savedMenu(project, element, { name: (asked) => (naming = asked) }),
            )}>{t('numberings-saved')}<ChevronDown size={12} /></button
        >
      </div>
    {/if}
  {/each}
</div>

{#if naming}
  <SetNaming
    title={naming.set
      ? t('numberings-rename-title', { name: naming.set.name })
      : t('numberings-save-title')}
    action={naming.set ? t('common-rename') : t('common-save')}
    name={naming.set?.name}
    ondone={(name) => nameSet(project, element, naming!, name)}
    onclose={() => (naming = null)}
  />
{/if}

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 38px;
  }
  li {
    border-bottom: 1px solid var(--line);
  }
  .head input {
    flex: none;
  }
  .name {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 6px;
    min-width: 0;
    padding: 5px 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
  }
  .name span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  button.name {
    cursor: pointer;
  }
  button.name:hover {
    background: var(--paper-hover);
  }
  .name small {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .off .name,
  .off .name small {
    color: var(--ink-4);
  }
  /* The settings of the one that is open, set in under its name. */
  .opened {
    padding: 0 0 14px 28px;
  }
  .tools {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }
  .add {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    padding: 2px 7px 2px 5px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-3);
    font-size: var(--text-xs);
    cursor: pointer;
  }
  .add:hover {
    background: var(--paper-hover);
    color: var(--accent-strong);
  }
  .link {
    margin-top: 10px;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--accent-strong);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .link:hover {
    text-decoration: underline;
  }
</style>
