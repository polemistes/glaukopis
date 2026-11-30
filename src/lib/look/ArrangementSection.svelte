<!--
  The arrangement of the page, in Look's part Page (record 0153): those
  that come with the program drawn small, to choose from, the one in force
  marked; and under them the one in force drawn in the page's proportions,
  where a frame is pressed to split it, join it again, say what it holds,
  what is done with more than it has room for, and where what it holds
  stands; a divide is dragged to change the shares. Every change is the
  whole arrangement written as a change of the document, or of the element
  Look's changes hold for. The header and the footer stand on the drawing
  as bands, with what their places hold (record 0154); a band pressed goes
  to its rows.
-->
<script lang="ts">
  import type { Arrangement, DocumentFormat, Frame, Margin, MarginItem } from '$lib/api/documents';
  import { t } from '$lib/i18n';
  import { points } from '$lib/editor/kinds';
  import {
    GIVEN,
    choose as chooseGiven,
    frameAt,
    given,
    givenOf,
    hasHeading,
    isLeaf,
    isOrdinary,
    join,
    named,
    runsAcross,
    setFrame,
    setGap,
    setShares,
    setTooMuch,
    split,
    tooMuchOf,
    type FramePath,
    type GivenId,
  } from './arrangements';

  interface Props {
    /** The look as the rows set it; the arrangement is written into its page. */
    f: DocumentFormat;
    /** Goes to the rows of the header or the footer, where its band is pressed. */
    ongo?: (which: 'header' | 'footer') => void;
  }
  let { f, ongo }: Props = $props();

  /** What a place of the header or the footer holds, in few words: the number of the page as a number. */
  function placeWords(items: MarginItem[]): string {
    return items
      .map((i) =>
        i.kind === 'page-number' ? '1' : i.kind === 'text' ? i.text : t(`format-item-${i.kind}`),
      )
      .filter((w) => w.trim())
      .join(' · ');
  }

  /** What is in force: none for the ordinary page. */
  const arrangement = $derived(f.page.arrangement ?? null);
  const chosen = $derived(givenOf(arrangement));
  /** The frame pressed in the drawing of the one in force. */
  let path = $state<FramePath | null>(null);

  /** Width over height of a page of the size the look has. */
  const ratio = $derived.by(() => {
    const sizes: Record<string, [number, number]> = {
      a4: [210, 297],
      a5: [148, 210],
      b5: [176, 250],
      letter: [216, 279],
      legal: [216, 356],
      'screen-16-9': [16, 9],
      'screen-4-3': [4, 3],
    };
    const known = sizes[f.page.size];
    if (known) return known[0] / known[1];
    const w = points(f.page.width) ?? 595;
    const h = points(f.page.height) ?? 842;
    return h > 0 ? w / h : 0.7;
  });

  function choose(id: GivenId) {
    f.page.arrangement = chooseGiven(id, arrangement);
    path = null;
  }

  /** The frame pressed split in two, the first of which is pressed then: it holds what the frame held. */
  function divide(how: Frame['split']) {
    if (!path) return;
    change(split(now, path, how));
    path = [...path, 0];
  }

  /** The one in force changed, as one's own. */
  function change(to: Arrangement) {
    f.page.arrangement = to;
  }

  const now = $derived(arrangement ?? given('text'));
  const frame = $derived(path ? frameAt(now.frame, path) : undefined);
  /** The split the pressed frame stands in, where it is columns or could be. */
  const parent = $derived(path && path.length ? frameAt(now.frame, path.slice(0, -1)) : undefined);
  const columnsPossible = $derived(
    !!parent &&
      parent.split === 'across' &&
      parent.parts.length > 1 &&
      parent.parts.every((p) => isLeaf(p) && p.holds === 'next'),
  );

  const holdsWords = $derived<[Frame['holds'], string][]>([
    ['heading', t('format-frame-heading')],
    ['heading-and-next', t('format-frame-heading-and-next')],
    ['next', t('format-frame-next')],
    ['item', t('format-frame-item')],
  ]);
  const items = $derived<[MarginItem['kind'], string][]>([
    ['page-number', t('format-item-page-number')],
    ['title', t('format-item-title')],
    ['subtitle', t('format-item-subtitle')],
    ['author', t('format-item-author')],
    ['date', t('format-item-date')],
    ['chapter', t('format-item-chapter')],
  ]);
  const tooMuchWords = $derived<[Frame['tooMuch'], string][]>([
    ['runs-on', t('format-frame-runs-on')],
    ['not-shown', t('format-frame-not-shown')],
    ['smaller', t('format-frame-smaller')],
  ]);
  const standsWords = $derived<[Frame['stands'], string][]>([
    ['top', t('format-frame-top')],
    ['middle', t('format-frame-middle')],
    ['foot', t('format-frame-foot')],
  ]);

  const same = (a: FramePath | null, b: FramePath) =>
    !!a && a.length === b.length && a.every((n, i) => n === b[i]);

  // ---- a divide dragged ----

  let dragging: { path: FramePath; i: number; box: DOMRect; across: boolean } | null = null;

  function grab(event: PointerEvent, at: FramePath, i: number, across: boolean) {
    const box = (event.currentTarget as HTMLElement).parentElement?.getBoundingClientRect();
    if (!box) return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    dragging = { path: at, i, box, across };
    event.preventDefault();
  }

  function drag(event: PointerEvent) {
    if (!dragging) return;
    const split = frameAt(now.frame, dragging.path);
    if (!split) return;
    const shares = split.parts.map((_, k) => split.shares[k] ?? 1);
    const { box, across, i } = dragging;
    const total = shares.reduce((a, b) => a + b, 0);
    if (total <= 0) return;
    // Where the pointer is, as a share of the whole, and where the parts before the divide begin.
    const at = across
      ? (event.clientX - box.left) / box.width
      : (event.clientY - box.top) / box.height;
    const before = shares.slice(0, i).reduce((a, b) => a + b, 0) / total;
    const pair = (shares[i] + shares[i + 1]) / total;
    const into = Math.min(Math.max(at - before, pair * 0.1), pair * 0.9);
    const next = [...shares];
    next[i] = Math.round((into / pair) * (shares[i] + shares[i + 1]) * 100) / 100;
    next[i + 1] = Math.round((shares[i] + shares[i + 1] - next[i]) * 100) / 100;
    change(setShares(now, dragging.path, next));
  }

  function release() {
    dragging = null;
  }
</script>

{#snippet drawn(fr: Frame, at: FramePath, editing: boolean)}
  {#if isLeaf(fr) || runsAcross(fr)}
    {#if editing}
      <button
        type="button"
        class="leaf {fr.holds}"
        class:chosen={same(path, at)}
        class:columns={runsAcross(fr)}
        aria-label={holdsWords.find(([h]) => h === fr.holds)?.[1]}
        onclick={() => (path = same(path, at) ? null : at)}
      ></button>
    {:else}
      <span class="leaf {fr.holds}" class:columns={runsAcross(fr)}></span>
    {/if}
  {:else}
    <span class="split {fr.split}">
      {#each fr.parts as part, i (i)}
        {@const share = fr.shares[i] ?? 1}
        <span class="part" style:flex={share > 0 ? `${share} 1 0` : '0 0 auto'}>
          {@render drawn(part, [...at, i], editing)}
        </span>
        {#if editing && i < fr.parts.length - 1 && share > 0 && (fr.shares[i + 1] ?? 1) > 0}
          <span
            class="divide"
            role="separator"
            aria-orientation={fr.split === 'across' ? 'vertical' : 'horizontal'}
            onpointerdown={(e) => grab(e, at, i, fr.split === 'across')}
            onpointermove={drag}
            onpointerup={release}
            onpointercancel={release}
          ></span>
        {/if}
      {/each}
    </span>
  {/if}
{/snippet}

<h4 data-at="arrangement">{t('format-arrangement')}</h4>
<div class="given" role="radiogroup" aria-label={t('format-arrangement')}>
  {#each GIVEN as id (id)}
    {@const a = given(id)}
    <button
      type="button"
      role="radio"
      aria-checked={chosen === id}
      class="choice"
      class:on={chosen === id}
      title={t(`format-arrangement-${id}`)}
      onclick={() => choose(id)}
    >
      <span class="page small" class:whole={a.wholePage} style:aspect-ratio={ratio}>
        {@render drawn(a.frame, [], false)}
      </span>
      <span class="name">{t(`format-arrangement-${id}`)}</span>
    </button>
  {/each}
</div>

{#if !hasHeading(arrangement)}
  <p class="told">{t('format-arrangement-no-heading')}</p>
{/if}
{#if !isOrdinary(arrangement)}
  <p class="told">{t('format-arrangement-elsewhere')}</p>
{/if}

{#snippet band(which: 'header' | 'footer', m: Margin)}
  <button
    type="button"
    class="band {which}"
    class:faint={!m.shown}
    data-band={which}
    aria-label={t(`format-margin-${which}`)}
    title={t(`format-margin-${which}`)}
    onclick={() => ongo?.(which)}
  >
    {#if m.shown}
      {#each [m.left, m.center, m.right] as items, i (i)}<span>{placeWords(items)}</span>{/each}
    {/if}
  </button>
{/snippet}

<div class="own">
  <span class="page large" class:whole={now.wholePage} style:aspect-ratio={ratio}>
    {@render drawn(now.frame, [], true)}
    {#if !now.wholePage}
      {@render band('header', f.header)}
      {@render band('footer', f.footer)}
    {/if}
  </span>
  {#if arrangement && !isOrdinary(arrangement)}
    <label class="row">
      <span class="what">{t('format-frame-too-much')}</span>
      <select
        value={tooMuchOf(now)}
        onchange={(e) => change(setTooMuch(now, e.currentTarget.value as Frame['tooMuch']))}
      >
        {#each tooMuchWords as [value, words] (value)}<option {value}>{words}</option>{/each}
      </select>
    </label>
  {/if}
  {#if arrangement && !isLeaf(now.frame)}
    <label class="row">
      <span class="what">{t('format-arrangement-gap')}</span>
      <input
        type="text"
        class="gap"
        value={now.gap}
        onchange={(e) => {
          const said = e.currentTarget.value.trim();
          if ((points(said) ?? -1) >= 0) change(setGap(now, said));
          else e.currentTarget.value = now.gap;
        }}
      />
    </label>
  {/if}
  {#if path && frame && (isLeaf(frame) || runsAcross(frame))}
    <div class="tools">
      <button type="button" onclick={() => divide('across')}
        >{t('format-frame-split-across')}</button
      >
      <button type="button" onclick={() => divide('down')}>{t('format-frame-split-down')}</button>
      {#if path.length}
        <button
          type="button"
          onclick={() => {
            change(join(now, path!));
            path = path!.slice(0, -1);
          }}>{t('format-frame-join')}</button
        >
      {/if}
    </div>
    <label class="row">
      <span class="what">{t('format-frame-holds')}</span>
      <select
        value={frame.holds}
        onchange={(e) =>
          change(
            setFrame(now, path!, {
              holds: e.currentTarget.value as Frame['holds'],
              item:
                e.currentTarget.value === 'item' ? (frame.item ?? { kind: 'page-number' }) : null,
            }),
          )}
      >
        {#each holdsWords as [value, words] (value)}<option {value}>{words}</option>{/each}
      </select>
    </label>
    {#if frame.holds === 'item'}
      <label class="row">
        <span class="what">{t('format-frame-item-which')}</span>
        <select
          value={frame.item?.kind ?? 'page-number'}
          onchange={(e) =>
            change(
              setFrame(now, path!, {
                item: { kind: e.currentTarget.value } as MarginItem,
              }),
            )}
        >
          {#each items as [value, words] (value)}<option {value}>{words}</option>{/each}
        </select>
      </label>
    {/if}
    {#if frame.holds !== 'heading' && frame.holds !== 'item' && tooMuchOf(now) !== 'runs-on'}
      <label class="row">
        <span class="what">{t('format-frame-stands')}</span>
        <select
          value={frame.stands}
          onchange={(e) =>
            change(setFrame(now, path!, { stands: e.currentTarget.value as Frame['stands'] }))}
        >
          {#each standsWords as [value, words] (value)}<option {value}>{words}</option>{/each}
        </select>
      </label>
    {/if}
    {#if columnsPossible && parent}
      <label class="row check">
        <span class="what">{t('format-frame-runs-across')}</span>
        <input
          type="checkbox"
          checked={parent.flows}
          onchange={(e) =>
            change(setFrame(now, path!.slice(0, -1), { flows: e.currentTarget.checked }))}
        />
      </label>
    {/if}
  {/if}
  {#if arrangement && !chosen}
    <label class="row">
      <span class="what">{t('format-arrangement-name')}</span>
      <input
        type="text"
        value={arrangement.name}
        onchange={(e) => change(named(now, e.currentTarget.value))}
      />
    </label>
  {/if}
</div>

<style>
  .given {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
    gap: 8px;
    margin: 4px 0 8px;
  }
  .choice {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 6px 4px;
    border: 1px solid transparent;
    border-radius: var(--radius-s);
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--text-xs);
    line-height: 1.25;
    text-align: center;
    cursor: pointer;
  }
  .choice:hover {
    background: var(--paper-hover);
  }
  .choice.on {
    border-color: var(--accent);
    background: var(--accent-softer);
    color: var(--ink);
  }
  .page {
    display: flex;
    box-sizing: border-box;
    border: 1px solid var(--line-strong);
    background: var(--paper-raised);
  }
  .page.small {
    width: 100%;
    max-height: 64px;
    padding: 6%;
  }
  .page.large {
    position: relative;
    width: 100%;
    max-width: 260px;
    max-height: 320px;
    padding: 8%;
  }
  /* The header and the footer, in the margins of the page drawn. */
  .band {
    position: absolute;
    left: 8%;
    right: 8%;
    height: 5.5%;
    min-height: 10px;
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    align-items: center;
    padding: 0 2px;
    border: 1px dashed var(--line-strong);
    border-radius: 2px;
    background: var(--gold-soft);
    color: var(--ink-2);
    font: inherit;
    font-size: 9px;
    line-height: 1;
    cursor: pointer;
  }
  .band.header {
    top: 1.5%;
  }
  .band.footer {
    bottom: 1.5%;
  }
  .band.faint {
    background: none;
    opacity: 0.55;
  }
  .band:hover {
    border-color: var(--accent);
  }
  .band span {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .band span:nth-child(2) {
    text-align: center;
  }
  .band span:nth-child(3) {
    text-align: right;
  }
  .page.whole {
    padding: 0;
  }
  .split {
    display: flex;
    flex: 1;
    gap: 3px;
    min-width: 0;
    min-height: 0;
  }
  .split.down {
    flex-direction: column;
  }
  .part {
    display: flex;
    min-width: 0;
    min-height: 4px;
  }
  .leaf {
    flex: 1;
    min-width: 4px;
    min-height: 4px;
    padding: 0;
    border: 1px solid var(--line-strong);
    border-radius: 2px;
    background: var(--paper-sunken);
  }
  .leaf.heading {
    min-height: 6px;
    background: var(--ink-3);
    border-color: var(--ink-3);
  }
  .page.large .leaf.heading {
    min-height: 12px;
  }
  .leaf.heading-and-next {
    background: linear-gradient(var(--ink-3) 0 12%, var(--paper-sunken) 12%);
  }
  .leaf.item {
    background: var(--gold-soft);
  }
  .leaf.columns {
    background: repeating-linear-gradient(
      90deg,
      var(--paper-sunken) 0 46%,
      var(--paper-raised) 46% 54%
    );
  }
  button.leaf {
    cursor: pointer;
  }
  button.leaf:hover {
    border-color: var(--accent);
  }
  button.leaf.chosen {
    border: 2px solid var(--accent);
  }
  .divide {
    flex: 0 0 6px;
    margin: 0 -4px;
    z-index: 1;
    cursor: col-resize;
    touch-action: none;
  }
  .split.down > .divide {
    margin: -4px 0;
    cursor: row-resize;
  }
  .divide:hover {
    background: var(--accent-soft);
  }
  .told {
    margin: 0 0 8px;
    font-size: var(--text-xs);
    color: var(--ink-3);
  }
  .own {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 8px;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .tools button {
    height: var(--control-h);
    padding: 0 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-s);
    background: var(--paper-raised);
    color: var(--ink);
    font: inherit;
    font-size: var(--text-sm);
    cursor: pointer;
  }
  .tools button:hover {
    background: var(--paper-hover);
  }
</style>
