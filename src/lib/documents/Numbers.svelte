<script lang="ts">
  /**
   * The numbers written into the names of a file that is brought in, *3. The
   * sea*: how many there are, with what is made of one of each way they are
   * written, and whether they are left out. Nothing where there are none.
   */
  import type { Imported } from '$lib/api/imported';
  import { t } from '$lib/i18n';
  import { numbersIn } from './numbers';

  interface Props {
    imported: Imported;
    /** Whether the document has a division that may be without a name. */
    nameless: boolean;
    /** Whether the numbers are left out. */
    out: boolean;
    disabled?: boolean;
  }
  let { imported, nameless, out = $bindable(), disabled = false }: Props = $props();

  const found = $derived(numbersIn(imported, nameless));
</script>

{#if found.count}
  <div class="numbers" data-numbers={found.count}>
    <label>
      <input type="checkbox" bind:checked={out} {disabled} />
      {t('documents-numbers', { count: found.count })}
    </label>
    {#if out}
      <ul class="selectable">
        {#each found.examples as { written, left } (written)}
          <li>
            {written} <span class="to">→</span>
            {#if left}{left}{:else}<em>{t('documents-numbers-no-name')}</em>{/if}
          </li>
        {/each}
      </ul>
    {/if}
  </div>
{/if}

<style>
  .numbers {
    margin: var(--space-3) 0;
  }
  label {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--ink-2);
    cursor: pointer;
  }
  input {
    accent-color: var(--accent);
    margin: 0;
  }
  /* What becomes of a few, under it, as far in as its words. */
  ul {
    max-height: 120px;
    overflow-y: auto;
    margin: 2px 0 0 23px;
    padding: 0;
    list-style: none;
    font-size: var(--text-sm);
    line-height: 1.5;
    color: var(--ink-3);
    overflow-wrap: anywhere;
  }
  .to {
    padding: 0 4px;
  }
  em {
    font-style: italic;
  }
</style>
