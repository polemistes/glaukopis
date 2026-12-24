<script lang="ts">
  /**
   * *Centre on page*, in the panel beside the pages: a box, or several together, is put in the
   * middle of its page, across or up and down.
   */
  import AlignCenterHorizontal from '@lucide/svelte/icons/align-center-horizontal';
  import AlignCenterVertical from '@lucide/svelte/icons/align-center-vertical';
  import { t } from '$lib/i18n';
  import IconButton from '$lib/ui/IconButton.svelte';
  import Field from '../panel/Field.svelte';
  import type { Lent } from '../doing/lent';

  interface Props {
    moving: Lent['moving'];
    /** Gives the pages the keys. */
    onkeys: () => void;
  }

  let { moving, onkeys }: Props = $props();

  const ways = [
    { along: 'x', name: 'pages-centre-across', icon: AlignCenterVertical },
    { along: 'y', name: 'pages-centre-down', icon: AlignCenterHorizontal },
  ] as const;
</script>

<div data-centre>
  <Field name={t('pages-centre')}>
    {#each ways as { along, name, icon: Icon } (along)}
      <IconButton
        label={t(name)}
        size="sm"
        disabled={!moving.canCentre(along)}
        data-centre-along={along}
        onmousedown={(event: MouseEvent) => event.preventDefault()}
        onclick={() => {
          moving.centre(along);
          onkeys();
        }}><Icon size={15} /></IconButton
      >
    {/each}
  </Field>
</div>
