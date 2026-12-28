<script lang="ts">
  /**
   * What lies over a text or a page while something is done with a number: the field in which another is typed, and the sign of
   * where one that is dragged would come to stand. Once in each window.
   */
  import { untrack } from 'svelte';
  import { t } from '$lib/i18n';
  import { focusAgain } from '$lib/ui/focus-again';
  import { onTop } from '$lib/ui/top';
  import { numberDrag } from './dragging.svelte';
  import { numberField, sayTyped } from './field.svelte';

  const asked = $derived(numberField.asked);
  const rect = $derived(typeof asked?.rect === 'function' ? asked.rect() : (asked?.rect ?? null));
  const drag = $derived(numberDrag.now);

  /** Leaves the field; with `back` the focus is where it was before. */
  let close: (back: boolean) => void = () => {};
  $effect(() => {
    if (asked && !rect) untrack(() => close(true));
  });

  /**
   * Puts the cursor in the field with the number selected, and gives the focus back where it was when it is closed by a key. Once:
   * what others read as the focus comes here, as the text that loses its cursor, is nothing that the field is made anew by.
   */
  const typedIn = (over: HTMLElement) => untrack(() => opened(over));

  function opened(over: HTMLElement) {
    const before = document.activeElement;
    // Over everything first: what is moved there loses the cursor.
    const top = onTop(over);
    const input = over.querySelector('input')!;
    const now = numberField.asked;
    const follows = typeof now?.rect === 'function';
    let done = false;
    close = (back) => {
      if (done) return;
      done = true;
      if (numberField.asked === now) numberField.asked = null;
      if (back && before instanceof HTMLElement && before.isConnected && before !== document.body)
        focusAgain(before);
    };
    const onkeydown = (event: KeyboardEvent) => {
      if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Enter' && now) sayTyped(now, input.value);
      close(true);
    };
    // What is pressed elsewhere has the focus it was given; what was typed is not said. So where the text is scrolled away.
    const leave = () => close(false);
    const since = performance.now();
    const scrolled = (event: Event) => {
      // Not by a text that comes to rest as it is opened.
      if (!follows && event.target !== input && performance.now() - since > 200) close(true);
    };
    input.addEventListener('keydown', onkeydown);
    input.addEventListener('blur', leave);
    window.addEventListener('scroll', scrolled, true);
    input.focus({ preventScroll: true });
    input.select();
    return () => {
      done = true;
      window.removeEventListener('scroll', scrolled, true);
      top.destroy();
    };
  }
</script>

{#if asked}
  {#key asked}
    <!-- What is within is moved to where it lies over everything; this stays. -->
    <div class="holder">
      <div
        class="over"
        {@attach typedIn}
        style:left="{rect ? rect.left + rect.width / 2 : 0}px"
        style:top="{rect ? rect.top + rect.height / 2 : 0}px"
      >
        <input
          type="text"
          value={asked.number.label ?? ''}
          aria-label={t('number-number')}
          size={Math.max(4, (asked.number.label ?? '').length + 2)}
          spellcheck="false"
          autocomplete="off"
          data-number-field
        />
      </div>
    </div>
  {/key}
{/if}

{#if drag}
  <div class="holder">
    <div class="landing" use:onTop aria-hidden="true">
      {#if drag.on}
        {@const { rect, line } = drag.on}
        <div
          class="line"
          style:left="{line.left}px"
          style:top="{line.top}px"
          style:width="{line.right - line.left}px"
          style:height="{line.bottom - line.top}px"
        ></div>
        <div
          class="number"
          data-number-lands
          style:left="{rect.left + rect.width / 2}px"
          style:top="{rect.top + rect.height / 2}px"
        >
          {drag.label}
        </div>
      {:else}
        <div class="number away" style:left="{drag.x}px" style:top="{drag.y}px">{drag.label}</div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .holder {
    display: contents;
  }
  .over,
  .landing {
    position: fixed;
    inset: auto;
    z-index: 950;
    margin: 0;
    padding: 0;
    border: none;
    background: transparent;
    overflow: visible;
  }
  .over {
    transform: translate(-50%, -50%);
  }
  input {
    box-sizing: border-box;
    height: 24px;
    margin: 0;
    padding: 0 4px;
    border: 1px solid var(--accent);
    border-radius: var(--radius-s);
    background: var(--paper-raised, var(--paper));
    box-shadow: var(--shadow-2);
    color: var(--ink);
    font-family: var(--font-text);
    font-size: var(--text-sm);
    font-variant-numeric: tabular-nums;
    text-align: center;
    outline: none;
  }
  .landing {
    left: 0;
    top: 0;
    width: 0;
    height: 0;
    pointer-events: none;
  }
  .line,
  .number {
    position: fixed;
  }
  /* The line that it would be the number of. */
  .line {
    border-radius: 2px;
    background: color-mix(in srgb, var(--accent) 16%, transparent);
  }
  .number {
    transform: translate(-50%, -50%);
    padding: 1px 7px;
    border-radius: 10px;
    background: var(--accent);
    color: var(--accent-ink);
    font-size: var(--text-xs);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    box-shadow: var(--shadow-2);
  }
  .number.away {
    background: var(--ink-3);
    color: var(--paper);
  }
</style>
