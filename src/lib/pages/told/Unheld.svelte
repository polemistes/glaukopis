<script lang="ts">
  /** That a tie does not hold, or that two texts in step are not so on a page, with why. */
  import { t } from '$lib/i18n';

  interface Props {
    why: 'box' | 'ties';
  }

  let { why }: Props = $props();
</script>

<span class="unheld" data-told-unheld={why}>
  {t('pages-tie-unheld')}: {t(why === 'box' ? 'pages-tie-unheld-box' : 'pages-tie-unheld-ties')}
</span>

<style>
  .unheld {
    color: var(--warn);
    font-size: var(--text-xs);
  }
</style>
