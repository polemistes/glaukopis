<script lang="ts" module>
  import type { Place } from '$lib/document/boxes';

  /** What is chosen of what the writer has in the element of the type that they leave: read once the question is answered. */
  export interface Keeping {
    /** The elements that are ticked, all of them from the start. */
    elements: string[];
    place: Place;
  }
</script>

<script lang="ts">
  /**
   * In the window *Choose …?*, what the writer has changed or added among what the type that is left brought, each with a tick:
   * what is ticked is kept, and goes where new texts go. Where no place for those is said, it is chosen here too.
   */
  import { t } from '$lib/i18n';
  import { untrack } from 'svelte';
  import PlaceChosen from '../boxes/PlaceChosen.svelte';
  import { elementName, type About } from '../told';

  interface Props {
    about: Pick<About, 'project' | 'at' | 'called'>;
    /** What could be kept. */
    own: readonly string[];
    /** No place for new texts is said. */
    asks: boolean;
    keeping: Keeping;
  }

  let { about, own, asks, keeping }: Props = $props();

  let ticked = $state(untrack(() => [...keeping.elements]));
  let place = $state.raw(untrack(() => keeping.place));
  $effect(() => {
    keeping.elements = own.filter((id) => ticked.includes(id));
    keeping.place = place;
  });
</script>

<fieldset data-kept-of-type>
  <legend>{t('pages-type-keep')}</legend>
  {#each own as id (id)}
    <label data-kept={id}>
      <input type="checkbox" value={id} bind:group={ticked} />
      <span class="serif truncate">{elementName(about, id)}</span>
    </label>
  {/each}
</fieldset>
{#if asks && ticked.length}
  <fieldset data-kept-place>
    <legend>{t('pages-new-texts-in')}</legend>
    <PlaceChosen {about} bind:place />
  </fieldset>
{/if}

<style>
  fieldset {
    margin: 14px 0 0;
    padding: 0;
    border: 0;
  }
  legend {
    margin-bottom: 4px;
    padding: 0;
    color: var(--ink-3);
    font-size: var(--text-sm);
    font-weight: 600;
  }
  label {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 28px;
    cursor: pointer;
  }
  input {
    margin: 0;
    accent-color: var(--accent);
  }
</style>
