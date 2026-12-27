<script lang="ts">
  import { t } from '$lib/i18n';

  let { size = 16 }: { size?: number } = $props();
</script>

<span
  class="spinner"
  style:width="{size}px"
  style:height="{size}px"
  role="progressbar"
  aria-label={t('ui-working')}
></span>

<style>
  .spinner {
    display: inline-block;
    border-radius: 50%;
    border: 2px solid var(--line-strong);
    border-top-color: var(--accent);
    /* In steps, with time between them: where each frame takes long, one that turns smoothly is all that the
       window comes to, and what it waits for does not get through (moving.test.ts). */
    animation: spin 0.8s steps(10) infinite;
    flex: none;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
</style>
