<script lang="ts">
  /**
   * Whether the name of the element that a box contains is printed as a
   * heading (sketch 18a): the same as *Name as a heading* in the menu of the
   * element, of that one element and not of those under it, so that it holds
   * in every kind of file. One step of undo.
   */
  import { t } from '$lib/i18n';
  import type { Adjusting } from '../adjusting.svelte';
  import { headingShown, showHeading } from './contained';

  interface Props {
    adjusting: Adjusting;
    /** The element that the box contains. */
    element: string;
  }

  let { adjusting, element }: Props = $props();

  const project = $derived(adjusting.about.project);
  const on = $derived(headingShown(project, element));
</script>

<button
  type="button"
  class="heading"
  role="switch"
  aria-checked={on}
  data-box-heading={on ? 'on' : 'off'}
  onclick={() => adjusting.change(() => showHeading(project, element, !on))}
>
  <span>{t('pages-contains-heading')}</span>
  <span class="track" class:on aria-hidden="true"><span class="knob"></span></span>
</button>

<style>
  .heading {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    height: 24px;
    margin: 0 -6px;
    padding: 0 6px;
    border: none;
    border-radius: var(--radius-s);
    background: transparent;
    color: var(--ink-2);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }
  .heading:hover {
    background: var(--paper-hover);
    color: var(--ink);
  }
  .heading:focus-visible {
    box-shadow: 0 0 0 2px var(--focus-ring);
    outline: none;
  }
  .track {
    position: relative;
    flex: none;
    width: 28px;
    height: 16px;
    border-radius: 8px;
    background: var(--line-strong);
    transition: background var(--fast) var(--ease);
  }
  .track.on {
    background: var(--accent);
  }
  .knob {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--paper-raised);
    transition: transform var(--fast) var(--ease);
  }
  .on .knob {
    transform: translateX(12px);
  }
</style>
