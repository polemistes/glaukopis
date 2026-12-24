<script lang="ts">
  /** The switch in the panel of an image or a table that gives it a caption, and takes it away. */
  import { t } from '$lib/i18n';

  interface Props {
    on: boolean;
    onchange: (on: boolean) => void;
  }

  let { on, onchange }: Props = $props();
</script>

<label class="row">
  <span>{t('figures-caption')}</span>
  <input
    type="checkbox"
    data-caption-switch
    checked={on}
    onchange={(event) => onchange(event.currentTarget.checked)}
  />
</label>

<style>
  .row {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr);
    align-items: center;
    gap: 8px;
    min-height: 28px;
    margin-top: 6px;
    cursor: pointer;
  }
  .row > span {
    color: var(--ink-3);
  }
  input {
    justify-self: start;
    accent-color: var(--accent);
  }
</style>
