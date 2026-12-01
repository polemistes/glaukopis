<script lang="ts">
  /**
   * What a copy of a PDF is made without: each kind the file holds besides
   * its pages, with how many and how large and a box, the pictures repeated
   * on the pages each shown, what is lost besides where it holds, and at the
   * foot what the copy comes to (`copy-without.svelte.ts`).
   */
  import { t } from '$lib/i18n';
  import { fileSize } from '$lib/library/format';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { comesTo, copyWithout, kindName, sayCount, warnings } from './copy-without.svelte';

  let { name }: { name: string } = $props();

  const reading = $derived(copyWithout.reading);
  const choice = $derived(copyWithout.choice);
</script>

<Dialog
  open
  title={t('files-without-title', { name })}
  subtitle={t('files-without-beside')}
  width={560}
  onclose={() => copyWithout.close()}
>
  <div class="body" data-copy-without>
    {#if reading.state === 'trying'}
      <p class="quiet line" role="status">
        <Spinner size={14} />
        {t('files-without-reading')}
      </p>
    {:else if reading.state === 'failed'}
      <p class="quiet line" role="status" data-copy-without-failed>{reading.message}</p>
    {:else}
      {@const holds = reading.holds}
      {#if holds.kinds.length === 0}
        <p class="quiet line">{t('files-without-nothing')}</p>
      {/if}
      <ul class="kinds">
        {#each holds.kinds as held (held.kind)}
          <li data-kind={held.kind}>
            {#if held.kind === 'repeated'}
              <span class="name heading">{kindName(held.kind)}</span>
              <ul class="pictures">
                {#each holds.repeated as picture (picture.key)}
                  <li>
                    <label class="row" data-picture={picture.key}>
                      <input
                        type="checkbox"
                        checked={choice.pictures.includes(picture.key)}
                        onchange={() => copyWithout.togglePicture(picture.key)}
                      />
                      <span class="picture">
                        {#if picture.picture}
                          <img
                            src={`data:image/png;base64,${picture.picture}`}
                            alt={t('files-without-picture-alt', {
                              width: picture.width,
                              height: picture.height,
                            })}
                          />
                        {:else}
                          <span class="quiet">
                            {t('files-without-picture-alt', {
                              width: picture.width,
                              height: picture.height,
                            })}
                          </span>
                        {/if}
                      </span>
                      <span class="count">
                        {t('files-without-on-pages', { count: picture.pages })}
                      </span>
                      <span class="size">{fileSize(picture.bytes)}</span>
                    </label>
                  </li>
                {/each}
              </ul>
            {:else}
              <label class="row">
                <input
                  type="checkbox"
                  checked={choice.kinds.includes(held.kind)}
                  onchange={() => copyWithout.toggle(held.kind)}
                />
                <span class="name">{kindName(held.kind)}</span>
                <span class="count">{sayCount(held)}</span>
                <span class="size">{fileSize(held.bytes)}</span>
              </label>
            {/if}
          </li>
        {/each}
      </ul>
      {#each warnings(holds, choice) as warning (warning)}
        <p class="warning" data-copy-without-warning>{warning}</p>
      {/each}
      <p class="comes-to" role="status" data-copy-without-comes-to>
        {t('files-without-comes-to', {
          before: fileSize(holds.before),
          after: fileSize(comesTo(holds, choice)),
        })}
      </p>
    {/if}
  </div>

  {#snippet footer()}
    <Button variant="ghost" onclick={() => copyWithout.close()}>{t('common-cancel')}</Button>
    <Button
      variant="primary"
      disabled={reading.state !== 'told'}
      onclick={() => void copyWithout.make()}
      data-copy-without-go
    >
      {t('files-without-go')}
    </Button>
  {/snippet}
</Dialog>

<style>
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
  }
  .kinds,
  .pictures {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .pictures {
    margin: 4px 0 4px 26px;
  }
  .row {
    display: grid;
    grid-template-columns: auto 1fr auto 5.5em;
    align-items: center;
    gap: 10px;
    padding: 4px 0;
    cursor: pointer;
  }
  .heading {
    display: block;
    padding: 4px 0 0 26px;
  }
  .count {
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .size {
    color: var(--ink-3);
    font-size: var(--text-sm);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .picture img {
    display: block;
    max-width: 240px;
    max-height: 96px;
    border: 1px solid var(--line);
    background: white;
  }
  .warning {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--text-sm);
  }
  .comes-to {
    margin: var(--space-1) 0 0;
    font-weight: 500;
  }
  .quiet {
    color: var(--ink-3);
  }
</style>
