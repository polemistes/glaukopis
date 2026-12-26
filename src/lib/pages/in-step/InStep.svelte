<script lang="ts">
  /**
   * Of a box that contains an element, in the panel beside the pages: *In step
   * with*, and what its text is kept in step with, the first where it is with
   * several. Pressed, the texts it can be in step with, those
   * it is in step with marked; one chosen, the three ways, each a check box
   * with what it found under it, told by the core for that pair. A way checked
   * writes both halves, one step of undo; the last taken off lets them go.
   * Opened where the text is in step with one, it shows the ways of that one at
   * once.
   */
  import Check from '@lucide/svelte/icons/check';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import Link from '@lucide/svelte/icons/link';
  import { onMount, untrack } from 'svelte';
  import type { InStepFound, MapBox } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import { testHook } from '$lib/shell/testing';
  import Opened from '$lib/ui/Opened.svelte';
  import type { Adjusting } from '../adjusting.svelte';
  import Field from '../panel/Field.svelte';
  import { containsNow, pagesTold } from '../boxes/contained';
  import { elementName } from '../told';
  import { tellingOf } from '../told/telling.svelte';
  import Unheld from '../told/Unheld.svelte';
  import {
    foundTold,
    inStepCandidates,
    inStepOf,
    keepInStep,
    wayName,
    WAYS,
    waysTold,
    type Way,
  } from './in-step';

  interface Props {
    adjusting: Adjusting;
    /** The box that is taken: where it contains an element, that is kept in step. */
    box: MapBox;
    /** Gives the pages the keys, when something has been chosen. */
    onkeys: () => void;
  }

  let { adjusting, box, onkeys }: Props = $props();

  const about = $derived(adjusting.about);
  /** The element it contains; nothing where it contains none. */
  const element = $derived.by(() => {
    const contains = containsNow(box);
    return contains && typeof contains === 'object' && 'element' in contains
      ? contains.element
      : null;
  });
  const now = $derived(element ? inStepOf(about.project, about.at, element) : []);
  const label = $derived(t('pages-in-step'));
  const telling = tellingOf();
  /** Why it is not in step on this page with the first of those that it is not so with; nothing where it is. */
  const unheld = $derived.by(() => {
    const page = adjusting.now?.way.page;
    if (page === undefined) return null;
    return now.map(({ halves }) => telling?.outOfStep(halves[0], page)).find((why) => why) ?? null;
  });

  let open = $state(false);
  /** The other text whose ways are shown; nothing while the texts are listed. */
  let chosen = $state<string | null>(null);
  /** What the ways found in the two, as the core told it, and of which pair. */
  let found = $state.raw<{ pair: string; found: InStepFound | null } | null>(null);

  /** Read only while it is open. */
  const candidates = $derived(
    open && element ? inStepCandidates(about, element, adjusting.now?.map ?? null) : [],
  );
  const ways = $derived(now.find((one) => one.with === chosen)?.ways ?? []);
  const pair = $derived(chosen && `${element} ${chosen}`);
  const foundNow = $derived(found && found.pair === pair ? found.found : null);

  // Opened, the ways of the one text it is in step with, else the texts.
  $effect(() => {
    if (!open) return;
    untrack(() => (chosen = now.length === 1 ? now[0].with : null));
  });
  // What the ways find, asked of the core for the pair that is shown.
  $effect(() => {
    const [a, b, asked] = [element, chosen, pair];
    if (!open || !a || !b || !asked) return;
    let gone = false;
    void adjusting.inStepFound(a, b).then((told) => {
      if (!gone) found = { pair: asked, found: told };
    });
    return () => (gone = true);
  });

  function turn(way: Way, on: boolean) {
    const [here, other] = [element, chosen];
    if (!here || !other) return;
    const next = on ? [...ways, way] : ways.filter((one) => one !== way);
    adjusting.change(() => keepInStep(about.project, about.at, here, other, next));
  }

  const name = (id: string) => elementName(about, id);

  // The scripts read what the window wrote, the halves as the document has them, and what the core finds.
  onMount(() => {
    testHook('__glaukopisInStep', {
      element: () => element,
      // All of the document, which a script has few elements in.
      halves: () =>
        about.project.tree(about.at).sequence.flatMap((id) =>
          about.project
            .adjustmentsOf(id)
            .filter((one) => one.on === 'tie' && !one.from)
            .map(({ id: half, element: of, said }) => ({ id: half, element: of, said })),
        ),
      found: (other: string) => (element ? adjusting.inStepFound(element, other) : null),
    });
    return () => testHook('__glaukopisInStep', undefined);
  });
</script>

{#snippet face()}
  <Link size={13} aria-hidden="true" />
  <span class="told" data-in-step-now={now[0]?.with ?? ''}
    >{now.length ? name(now[0].with) : t('adjust-none')}</span
  >
{/snippet}

{#if element}
  <div data-in-step>
    <Field name={label}>
      <Opened {label} {face} width={340} bind:open>
        {#if chosen}
          <div class="head">
            <button
              type="button"
              class="back"
              aria-label={t('pages-in-step-back')}
              data-in-step-back
              onclick={() => (chosen = null)}
            >
              <ChevronLeft size={14} />
            </button>
            <span class="pair" data-in-step-pair={chosen}>
              {t('pages-in-step-pair', { one: name(element!), other: name(chosen) })}
            </span>
          </div>
          <div class="ways">
            {#each WAYS as way (way)}
              <label class="way" data-in-step-way={way}>
                <input
                  type="checkbox"
                  checked={ways.includes(way)}
                  onchange={(event) => {
                    turn(way, event.currentTarget.checked);
                    onkeys();
                  }}
                />
                <span class="said">
                  <span class="name">{wayName(way)}</span>
                  <span class="counted" data-in-step-found={way}>
                    {foundNow ? foundTold(way, foundNow) : ' '}
                  </span>
                </span>
              </label>
            {/each}
          </div>
        {:else}
          <div class="head"><span class="pair">{label}</span></div>
          <div class="texts">
            {#each candidates as id (id)}
              {@const with_ = now.find((one) => one.with === id)}
              {@const pages = pagesTold(about.boxed ?? {}, about.pages, id)}
              <button
                type="button"
                class="text"
                class:now={!!with_}
                data-in-step-text={id}
                onclick={() => (chosen = id)}
              >
                <span class="what">
                  <span class="serif">{name(id)}</span>
                  {#if with_}<span class="by">{waysTold(with_.ways)}</span>{/if}
                </span>
                {#if with_}<Check size={14} aria-hidden="true" />{/if}
                {#if pages}<span class="on">{pages}</span>{/if}
              </button>
            {:else}
              <p class="none">{t('pages-in-step-none')}</p>
            {/each}
          </div>
        {/if}
      </Opened>
    </Field>
    {#if unheld}<p class="unheld"><Unheld why={unheld} /></p>{/if}
  </div>
{/if}

<style>
  .told {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .unheld {
    margin: 2px 0 6px;
    line-height: 1.4;
  }
  .head {
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 30px;
    padding: 6px 12px 2px;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-weight: 600;
  }
  .pair {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .back {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    margin-left: -6px;
    padding: 0;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .back:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .ways {
    padding: 2px 4px 8px;
  }
  .way {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 6px 8px;
    border-radius: var(--radius-s);
    cursor: pointer;
  }
  .way:hover {
    background: var(--paper-hover);
  }
  .way input {
    flex: none;
    width: 16px;
    height: 16px;
    margin: 2px 0 0;
    accent-color: var(--accent);
  }
  .said {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .name {
    color: var(--ink);
  }
  .counted {
    min-height: 1.4em;
    color: var(--ink-3);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  .texts {
    display: flex;
    flex-direction: column;
    max-height: 280px;
    padding: 2px 4px 6px;
    overflow-y: auto;
  }
  .text {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 30px;
    padding: 4px 8px;
    border: none;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .text:hover {
    background: var(--paper-hover);
  }
  .text > :global(svg) {
    flex: none;
    color: var(--accent);
  }
  .what {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
  }
  .what > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .now .serif {
    color: var(--accent-strong);
  }
  .by {
    color: var(--ink-3);
    font-size: var(--text-xs);
  }
  .on {
    flex: none;
    color: var(--ink-4);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
  }
  .none {
    margin: 0;
    padding: 4px 8px;
    color: var(--ink-3);
  }
</style>
