<script lang="ts">
  /** The places in a line that a tab goes to: where each is, how what follows stands to it, and what fills the room before it. */
  import TextAlignCenter from '@lucide/svelte/icons/text-align-center';
  import TextAlignEnd from '@lucide/svelte/icons/text-align-end';
  import TextAlignStart from '@lucide/svelte/icons/text-align-start';
  import X from '@lucide/svelte/icons/x';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Segmented from '$lib/ui/Segmented.svelte';
  import { lengthTold } from '../told';
  import Add from './Add.svelte';
  import { lengthSaid } from './numbers';
  import { added, inOrder, type Tab } from './tabs';
  import Written from './Written.svelte';

  interface Props {
    label: string;
    value: readonly Tab[];
    onchange: (value: Tab[]) => void;
    unit?: 'mm' | 'pt';
  }

  let { label, value, onchange, unit = 'mm' }: Props = $props();

  let now = $derived(value);

  function say(next: Tab[]) {
    now = next;
    onchange(next);
  }
  const change = (i: number, changed: Partial<Tab>) =>
    say(inOrder(now.map((tab, n) => (n === i ? { ...tab, ...changed } : tab))));

  function atSaid(i: number, written: string): boolean {
    const end = t('dials-tab-end').toLocaleLowerCase();
    const at = written.trim().toLocaleLowerCase() === end ? 0 : lengthSaid(written, unit);
    if (at === null || at < 0) return false;
    change(i, { at });
    return true;
  }
</script>

<div class="tabs" role="group" aria-label={label}>
  {#each now as tab, i (i)}
    <div class="tab" data-tab={i}>
      <div class="row">
        <Written
          label={t('dials-tab-at')}
          told={tab.at ? lengthTold(tab.at, unit) : t('dials-tab-end')}
          align="start"
          onsay={(written) => atSaid(i, written)}
        />
        <Segmented
          value={tab.align === 'justified' ? 'start' : tab.align}
          options={[
            {
              value: 'start',
              label: t('dials-tab-start'),
              icon: TextAlignStart,
              iconOnly: true,
            },
            {
              value: 'middle',
              label: t('dials-tab-middle'),
              icon: TextAlignCenter,
              iconOnly: true,
            },
            { value: 'end', label: t('dials-tab-align-end'), icon: TextAlignEnd, iconOnly: true },
          ]}
          label={t('dials-tab-align')}
          size="sm"
          onchange={(align) => change(i, { align })}
        />
        <span class="fill">{t('dials-tab-fill')}</span>
        <Written
          label={t('dials-tab-fill')}
          told={tab.fill}
          placeholder="–"
          align="middle"
          onsay={(fill) => {
            change(i, { fill: fill.trim() });
            return true;
          }}
        />
        <IconButton
          label={t('dials-tab-remove')}
          size="sm"
          onclick={() => say(now.filter((_, n) => n !== i))}
        >
          <X size={14} />
        </IconButton>
      </div>
      <label>
        <input
          type="checkbox"
          checked={tab.past}
          onchange={(event) => change(i, { past: event.currentTarget.checked })}
        />
        {t('dials-tab-past')}
      </label>
    </div>
  {/each}
  <Add label={t('dials-tab-add')} onclick={() => say(added(now))} />
</div>

<style>
  .tab {
    padding: 5px 0 6px;
    border-bottom: 1px solid var(--line);
  }
  .row {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .fill {
    margin-left: auto;
    color: var(--ink-3);
    font-size: var(--text-sm);
  }
  label {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    margin-top: 5px;
    color: var(--ink-2);
    font-size: var(--text-sm);
    cursor: pointer;
  }
  label input {
    width: 14px;
    height: 14px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
