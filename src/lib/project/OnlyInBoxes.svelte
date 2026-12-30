<!--
  *Only in boxes*, said where an element that is so stands, beside what it is set as
  (`PartWord.svelte`): at the end of its row, over its name in the text, or on its box in the diagram.
  It is there always, and not only while the pages are shown.
-->
<script lang="ts">
  import { t } from '$lib/i18n';

  let { at }: { at: 'row' | 'name' | 'box' } = $props();
</script>

<span class="only at-{at}" data-only-in-boxes>{t('project-only-in-boxes')}</span>

<style>
  .only {
    flex: none;
    padding: 0 4px;
    color: var(--ink-3);
    font-family: var(--font-ui);
    font-size: 10.5px;
    font-style: normal;
    font-weight: 400;
    line-height: 16px;
    white-space: nowrap;
    user-select: none;
  }
  .at-name {
    margin: 0 6px 0 -4px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .at-box {
    background: var(--paper-raised);
    font-size: 9px;
    line-height: 13px;
  }
</style>
