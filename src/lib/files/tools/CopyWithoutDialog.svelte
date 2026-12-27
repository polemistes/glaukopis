<script lang="ts">
  /**
   * What a copy of a PDF is made without: each kind the file holds besides
   * its pages, with how many and how large and a box, the pictures repeated
   * on the pages each shown, what is lost besides where it holds, and at the
   * foot what the copy comes to (`copy-without.svelte.ts`). A kind unfolded
   * by its chevron lists what it holds, thing by thing, so that it is seen
   * what goes; a thing that lies on a page shows that page
   * beside the list, with a frame where it lies.
   */
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import { t } from '$lib/i18n';
  import { fileSize } from '$lib/references/format';
  import Button from '$lib/ui/Button.svelte';
  import Dialog from '$lib/ui/Dialog.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { comesTo, copyWithout, kindName, sayCount, warnings } from './copy-without.svelte';
  import { thingLine } from './things';

  let { name }: { name: string } = $props();

  const reading = $derived(copyWithout.reading);
  const choice = $derived(copyWithout.choice);
  const shown = $derived(copyWithout.shown);
</script>

<Dialog
  open
  title={t('files-without-title', { name })}
  subtitle={t('files-without-beside')}
  width={shown ? 1080 : 620}
  onclose={() => copyWithout.close()}
  written={false}
>
  <div class="split" class:paged={!!shown}>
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
                {@const unfolded = copyWithout.unfolded[held.kind]}
                <div class="kind-row">
                  <button
                    type="button"
                    class="chevron"
                    class:open={!!unfolded}
                    aria-expanded={!!unfolded}
                    aria-label={unfolded ? t('files-thing-hide') : t('files-thing-show')}
                    data-unfold={held.kind}
                    onclick={() => void copyWithout.unfold(held.kind)}
                  >
                    <ChevronRight size={14} />
                  </button>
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
                </div>
                {#if unfolded?.state === 'trying'}
                  <p class="quiet line within" role="status">
                    <Spinner size={12} />
                    {t('files-without-reading')}
                  </p>
                {:else if unfolded?.state === 'failed'}
                  <p class="quiet line within" role="status">{unfolded.message}</p>
                {:else if unfolded?.state === 'told'}
                  {@const things = unfolded.things}
                  {#if held.kind === 'thumbnails'}
                    <div class="thumbnails within" data-things={held.kind}>
                      {#each things.things as thing, i (i)}
                        <figure>
                          {#if thing.picture}
                            <img src={`data:image/png;base64,${thing.picture}`} alt="" />
                          {/if}
                          <figcaption>
                            {t('files-thing-page', { page: thing.page ?? 0 })}
                          </figcaption>
                        </figure>
                      {/each}
                    </div>
                  {:else}
                    <ul class="things within" data-things={held.kind}>
                      {#each things.things as thing, i (i)}
                        {@const line = thingLine(held.kind, thing)}
                        {@const onPage = thing.page !== null && thing.place !== null}
                        <li
                          style:padding-left="{thing.depth * 16}px"
                          class:on={onPage &&
                            shown?.page === thing.page &&
                            shown?.place?.left === thing.place?.left &&
                            shown?.place?.top === thing.place?.top}
                          data-thing
                        >
                          {#if onPage}
                            <button
                              type="button"
                              class="thing pressable"
                              title={t('files-thing-show-page')}
                              onclick={() => void copyWithout.showPage(thing.page!, thing.place)}
                            >
                              <span class="thing-head">
                                <span class="head-words">{line.head}</span>
                                {#if line.size}<span class="size">{line.size}</span>{/if}
                                {#if line.at}<span class="at">{line.at}</span>{/if}
                              </span>
                              {#if line.text}
                                <span class="thing-text" class:code={line.code}>{line.text}</span>
                              {/if}
                            </button>
                          {:else}
                            <div class="thing">
                              <span class="thing-head">
                                <span class="head-words">{line.head}</span>
                                {#if line.size}<span class="size">{line.size}</span>{/if}
                                {#if line.at}<span class="at">{line.at}</span>{/if}
                              </span>
                              {#if line.text}
                                <span class="thing-text" class:code={line.code}>{line.text}</span>
                              {/if}
                            </div>
                          {/if}
                        </li>
                      {/each}
                      {#if things.total > things.things.length}
                        <li class="quiet more" data-things-more>
                          {t('files-thing-more', { count: things.total - things.things.length })}
                        </li>
                      {/if}
                      {#if things.total === 0}
                        <li class="quiet">{t('files-thing-none')}</li>
                      {/if}
                    </ul>
                  {/if}
                {/if}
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
    {#if shown}
      <!-- The page a thing lies on, with a frame where it lies. -->
      <div class="page" data-thing-page={shown.page}>
        <p class="quiet page-number">{t('files-thing-page', { page: shown.page })}</p>
        {#if shown.url}
          <div class="sheet">
            <img src={shown.url} alt={t('files-thing-page', { page: shown.page })} />
            {#if shown.place}
              <span
                class="frame"
                data-thing-frame
                style:left="{shown.place.left * 100}%"
                style:top="{shown.place.top * 100}%"
                style:width="{shown.place.width * 100}%"
                style:height="{shown.place.height * 100}%"
              ></span>
            {/if}
          </div>
        {:else if shown.failed}
          <p class="quiet">{shown.failed}</p>
        {:else}
          <p class="quiet line"><Spinner size={14} /></p>
        {/if}
      </div>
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
  .split.paged {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 440px);
    gap: var(--space-3);
    align-items: start;
  }
  .body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }
  .kind-row {
    display: grid;
    grid-template-columns: 20px 1fr;
    align-items: center;
  }
  .chevron {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .chevron:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .chevron :global(svg) {
    transition: transform 0.12s;
  }
  .chevron.open :global(svg) {
    transform: rotate(90deg);
  }
  .within {
    margin: 0 0 6px 46px;
  }
  .things {
    list-style: none;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
    max-height: 320px;
    overflow-y: auto;
    border-left: 2px solid var(--line);
  }
  .things li {
    min-width: 0;
  }
  .thing {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    padding: 4px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
  }
  .thing.pressable {
    cursor: pointer;
  }
  .thing.pressable:hover,
  .on .thing {
    background: var(--paper-hover);
  }
  .on .thing {
    box-shadow: inset 2px 0 0 var(--accent);
  }
  .thing-head {
    display: flex;
    align-items: baseline;
    gap: 10px;
    min-width: 0;
  }
  .head-words {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    font-size: var(--text-sm);
    font-weight: 500;
  }
  .at {
    flex: none;
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .thing-text {
    color: var(--ink-2);
    font-size: var(--text-sm);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-height: 12em;
    overflow-y: auto;
  }
  .thing-text.code {
    font-family: var(--font-mono);
    font-size: var(--text-xs);
  }
  .more {
    padding: 4px 8px;
    font-size: var(--text-sm);
  }
  .thumbnails {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .thumbnails figure {
    margin: 0;
    text-align: center;
  }
  .thumbnails img {
    display: block;
    max-width: 72px;
    max-height: 96px;
    border: 1px solid var(--line);
    background: white;
  }
  .thumbnails figcaption {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .page {
    position: sticky;
    top: 0;
    min-width: 0;
  }
  .page-number {
    margin: 0 0 4px;
    font-size: var(--text-sm);
  }
  .sheet {
    position: relative;
    border: 1px solid var(--line);
    background: white;
  }
  .sheet img {
    display: block;
    width: 100%;
    height: auto;
  }
  .frame {
    position: absolute;
    min-width: 6px;
    min-height: 6px;
    margin: -3px 0 0 -3px;
    padding: 3px;
    border: 2px solid var(--accent);
    border-radius: 3px;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent);
    pointer-events: none;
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
