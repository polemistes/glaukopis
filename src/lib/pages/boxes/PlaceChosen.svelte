<script lang="ts">
  /**
   * Where what is new in the boxes of a document is to go, to be chosen (`document/new-texts.svelte.ts`): a new element, whose
   * name can be written over, and under it the elements of the document in the order of the tree. Only those in view are
   * drawn, however long the document is.
   */
  import type { Place } from '$lib/document/boxes';
  import { t } from '$lib/i18n';
  import FixedRows from '$lib/ui/FixedRows.svelte';
  import type { About } from '../told';
  import { placesForNew, type ElementRow } from './contained';

  interface Props {
    about: Pick<About, 'project' | 'at' | 'called'>;
    place: Place;
  }

  let { about, place = $bindable() }: Props = $props();

  const rows = $derived(placesForNew(about));
  const element = $derived('element' in place ? place.element : null);
  // svelte-ignore state_referenced_locally
  let name = $state('name' in place ? place.name : '');
  const uid = $props.id();

  const ROW = 30;
</script>

<div class="places" role="radiogroup" aria-label={t('pages-new-texts-in')}>
  <div class="row">
    <input
      type="radio"
      name={uid}
      aria-label={t('pages-new-texts-new')}
      checked={element === null}
      onchange={() => (place = { name })}
      data-place-new
    />
    <input
      type="text"
      aria-label={t('pages-new-texts-name')}
      autocomplete="off"
      spellcheck="false"
      bind:value={name}
      onfocus={() => (place = { name })}
      oninput={() => (place = { name })}
      data-place-name
    />
  </div>
  <div class="rule" role="separator"></div>
  <div class="elements" style:height="{Math.min(8, rows.length) * ROW}px">
    <FixedRows items={rows} rowHeight={ROW} key={(row) => row.id} role="presentation">
      {#snippet row(of: ElementRow)}
        <label class="row" class:off={!of.free} style:padding-left="{of.depth * 14}px">
          <input
            type="radio"
            name={uid}
            checked={element === of.id}
            disabled={!of.free}
            onchange={() => (place = { element: of.id })}
            data-place={of.id}
          />
          <span class="serif truncate">{of.name}</span>
        </label>
      {/snippet}
    </FixedRows>
  </div>
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 30px;
  }
  .row input[type='radio'] {
    flex: none;
    margin: 0 0 0 2px;
    accent-color: var(--accent);
  }
  .row input[type='text'] {
    flex: 1;
    min-width: 0;
    height: 28px;
    padding: 0 8px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
  }
  .row input[type='text']:focus-visible {
    border-color: var(--accent);
    outline: 2px solid var(--focus-ring);
  }
  label.row {
    cursor: pointer;
  }
  .off {
    color: var(--ink-4);
    cursor: default;
  }
  .rule {
    height: 1px;
    margin: 6px 0;
    background: var(--line);
  }
  .elements {
    position: relative;
  }
</style>
