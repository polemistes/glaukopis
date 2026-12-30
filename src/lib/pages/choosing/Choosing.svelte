<script lang="ts">
  /**
   * Choosing a document type: every type that is a kind of thing made, each as
   * a page of the document's own text set in it, under its name, over the pages
   * of the side, which stay as they were under it. The one pressed is taken; at
   * the right stand its name, the few choices it names for itself and *Use
   * this*. A double click on a type is the same as *Use this*; Escape, or the
   * cross at the right, goes back to the pages without choosing. What is made
   * and chosen is `choosing-types.svelte.ts`.
   */
  import { onMount, tick, untrack } from 'svelte';
  import X from '@lucide/svelte/icons/x';
  import { templateName } from '$lib/document/documents.svelte';
  import { templateGroupWords, typeDescribed } from '$lib/document/templates';
  import { choiceName, optionName } from '$lib/document/choices';
  import { t } from '$lib/i18n';
  import { testHook } from '$lib/shell/testing';
  import Button from '$lib/ui/Button.svelte';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Select from '$lib/ui/Select.svelte';
  import Spinner from '$lib/ui/Spinner.svelte';
  import { drawn } from '../drawn';
  import type { Choosing } from './choosing-types.svelte';
  import { fitted, type Offered } from './offered';

  interface Props {
    choosing: Choosing;
    /** It is in a window of its own, which has a cross. */
    apart?: boolean;
  }

  let { choosing, apart = false }: Props = $props();

  /** How much room a page has in its place, in pixels. */
  const ROOM = { width: 168, height: 216 };
  /** A millimetre in points, for the size of a page that is not made yet. */
  const MM = 72 / 25.4;

  const project = $derived(choosing.project);
  const nameOf = (o: Offered) => templateName(project, o.id) || o.name;

  /** The types in their groups, a heading over each where the group is another than that before. */
  const groups = $derived.by(() => {
    const out: { group: Offered['group']; types: Offered[] }[] = [];
    for (const o of choosing.offered) {
      const last = out[out.length - 1];
      if (last && last.group === o.group) last.types.push(o);
      else out.push({ group: o.group, types: [o] });
    }
    return out;
  });

  const taken = $derived(choosing.offered.find((o) => o.id === choosing.taken) ?? null);
  const choices = $derived(taken ? (choosing.choices.get(taken.id) ?? []) : []);
  const options = $derived(taken ? (choosing.options.get(taken.id) ?? {}) : {});

  // ---- what is in view ----

  let grid = $state<HTMLElement>();
  const placeOf = (id: string) =>
    grid?.querySelector<HTMLElement>(`[data-type="${CSS.escape(id)}"]`);

  // Each type's place tells when it comes into view, so that its page is made before those that are not.
  onMount(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.type;
          if (id) choosing.see(id, entry.isIntersecting);
        }
      },
      { root: grid, rootMargin: '200px 0px' },
    );
    const watched = new Set<Element>();
    const watch = () => {
      for (const el of grid?.querySelectorAll('[data-type]') ?? [])
        if (!watched.has(el)) {
          watched.add(el);
          observer.observe(el);
        }
    };
    const mutations = new MutationObserver(watch);
    if (grid) mutations.observe(grid, { childList: true, subtree: true });
    watch();
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  });

  // The type the document has is in view as the choosing opens, and has the keys.
  let shown = false;
  $effect(() => {
    const id = choosing.taken;
    if (shown || !id || !choosing.offered.length) return;
    shown = true;
    void tick().then(() =>
      untrack(() => {
        const place = placeOf(id);
        place?.scrollIntoView({ block: 'nearest' });
        place?.focus({ preventScroll: true });
      }),
    );
  });

  /** The first of two clicks was on a type: the second, on the same, chooses it. */
  function onclick(event: MouseEvent, id: string) {
    if (event.detail >= 2) return;
    choosing.take(id);
  }

  // The e2e scripts tell the pages made apart, and what is chosen: a picture does not tell them.
  // A page not made yet is `coming`, one that could not be made `failed`.
  onMount(() => {
    testHook('__glaukopisChoosing', {
      made: () =>
        Object.fromEntries(
          choosing.offered.map((o) => {
            const made = choosing.madeOf(o.id);
            return [
              o.id,
              made
                ? { page: made.page, svg: made.svg.length, sum: sum(made.svg) }
                : made === null
                  ? 'failed'
                  : 'coming',
            ];
          }),
        ),
      taken: () => choosing.taken,
      options: (id: string) => ({ ...(choosing.options.get(id) ?? {}) }),
    });
    return () => testHook('__glaukopisChoosing', undefined);
  });
  /** A sum of a picture, by which two are told apart. */
  function sum(svg: string): number {
    let h = 0;
    for (let i = 0; i < svg.length; i++) h = (h * 31 + svg.charCodeAt(i)) | 0;
    return h;
  }
</script>

<div class="choosing" data-choosing>
  <div class="grid" bind:this={grid} role="radiogroup" aria-label={t('chooser-title')}>
    {#each groups as { group, types }, i (`${group}-${i}`)}
      {#if group !== 'plain'}<h4>{templateGroupWords(group)}</h4>{/if}
      {#each types as o (o.id)}
        {@const made = choosing.madeOf(o.id)}
        {@const size = made ?? { width: o.width * MM, height: o.height * MM }}
        {@const drawnAt = fitted(size, ROOM)}
        <button
          type="button"
          class="type"
          class:taken={o.id === choosing.taken}
          role="radio"
          aria-checked={o.id === choosing.taken}
          data-type={o.id}
          data-made={made ? made.page : made === null ? 'none' : undefined}
          onclick={(e) => onclick(e, o.id)}
          ondblclick={() => void choosing.use(o.id)}
        >
          <span class="room">
            <span class="page" style:width="{drawnAt.width}px" style:height="{drawnAt.height}px">
              {#if made}
                <canvas
                  aria-hidden="true"
                  use:drawn={{ svg: made.svg, width: drawnAt.width, height: drawnAt.height }}
                ></canvas>
              {:else if made === undefined}
                <span class="coming"><Spinner size={16} /></span>
              {/if}
            </span>
          </span>
          <span class="name">{nameOf(o)}</span>
        </button>
      {/each}
    {/each}
  </div>

  <aside class="panel" aria-label={taken ? nameOf(taken) : t('chooser-title')} data-choosing-panel>
    <div class="head">
      <h2>{taken ? nameOf(taken) : ''}</h2>
      {#if !apart}
        <IconButton
          label={t('chooser-back')}
          size="sm"
          data-choosing-back
          onclick={() => choosing.close()}
        >
          <X size={15} />
        </IconButton>
      {/if}
    </div>
    {#if taken}
      {#if typeDescribed(taken)}<p class="about" data-described>{typeDescribed(taken)}</p>{/if}
      {#each choices as choice (choice.id)}
        <div class="choice" data-choice={choice.id}>
          <Select
            label={choiceName(choice)}
            value={options[choice.id] ?? ''}
            options={[
              ...(options[choice.id] ? [] : [{ value: '', label: t('chooser-as-it-is') }]),
              ...choice.options.map((o) => ({ value: o.id, label: optionName(choice, o) })),
            ]}
            onchange={(option) => choosing.choose(taken.id, choice.id, option)}
          />
        </div>
      {/each}
      <label class="captions" class:off={!choosing.begins.has(taken.id)}>
        <input
          type="checkbox"
          data-choosing-captions
          disabled={!choosing.begins.has(taken.id)}
          bind:checked={choosing.captions}
        />
        <span>{t('doing-captions')}</span>
      </label>
      <div class="use">
        <Button
          variant="primary"
          disabled={choosing.using}
          data-choosing-use
          onclick={() => void choosing.use(taken.id)}>{t('chooser-use')}</Button
        >
      </div>
    {/if}
  </aside>
</div>

<style>
  .choosing {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: flex;
    background: var(--paper-sunken);
  }
  .grid {
    flex: 1;
    /* In a narrow window the panel gives way, so that one can still choose. */
    min-width: min(196px, 45%);
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(196px, 100%), 1fr));
    align-content: start;
    gap: 8px 12px;
    padding: 16px 20px 32px;
    overflow-y: auto;
  }
  h4 {
    grid-column: 1 / -1;
    margin: 14px 0 0 4px;
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--ink-4);
  }
  .type {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 14px 10px 12px;
    border: 2px solid transparent;
    border-radius: var(--radius-l, 10px);
    background: transparent;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .type:hover {
    background: var(--paper-hover);
  }
  .type.taken {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .type:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px var(--focus-ring);
  }
  .room {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 168px;
    height: 216px;
  }
  /* White in every colour of the window: it is paper. */
  .page {
    position: relative;
    display: block;
    background: #fff;
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.06),
      0 1px 3px rgba(0, 0, 0, 0.14);
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .coming {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--ink-4);
  }
  .name {
    font-size: var(--text-md);
    font-weight: 500;
  }
  .panel {
    flex: 0 1 300px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    padding: 18px 20px;
    border-left: 1px solid var(--line);
    background: var(--paper);
    overflow-y: auto;
  }
  .head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
  }
  h2 {
    margin: 2px 0 0;
    font-size: var(--text-lg, 17px);
    font-weight: 600;
  }
  .about {
    margin: -8px 0 0;
    color: var(--ink-3);
    font-size: var(--text-sm);
    line-height: 1.45;
  }
  .captions {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .captions.off {
    color: var(--ink-4);
  }
  .captions input {
    accent-color: var(--accent);
  }
  .use {
    margin-top: 4px;
  }
</style>
