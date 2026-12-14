<script lang="ts">
  /**
   * What the bar of a box that is taken has of what it contains (sketches
   * 18a, 18b and 19): what that is, chosen there; of an element, whether its
   * name is printed as a heading; and of a text, the style it is of.
   */
  import type { MapBox } from '$lib/api/pages';
  import { t } from '$lib/i18n';
  import type { Adjusting } from '../adjusting.svelte';
  import Contains from './Contains.svelte';
  import { containsNow, newStyle } from './contained';
  import Heading from './Heading.svelte';
  import TextStyleField from './TextStyleField.svelte';

  interface Props {
    adjusting: Adjusting;
    box: MapBox;
    onkeys: () => void;
  }

  let { adjusting, box, onkeys }: Props = $props();

  const about = $derived(adjusting.about);
  const now = $derived(containsNow(box));
  const element = $derived(now && typeof now === 'object' && 'element' in now ? now.element : null);
  const hasText = $derived(['element', 'part', 'text', 'beside'].includes(box.carries));
  /** The style its text is said to be of, where it was drawn, or as the design says it. */
  const style = $derived.by((): string | null => {
    const said = adjusting.drawn?.said.textStyle ?? adjusting.now?.told?.look?.textStyle;
    return typeof said === 'string' && said.trim() ? said : null;
  });

  function made(written: string) {
    adjusting.change(() => {
      const name = newStyle(about.project, about.at, written);
      if (name) adjusting.sayOfBox({ textStyle: name });
    });
    onkeys();
  }
</script>

<Contains {adjusting} {box} {onkeys} />
{#if element}<Heading {adjusting} {element} />{/if}
{#if hasText}
  <span class="style" data-box-style>
    <TextStyleField
      label={t('adjust-text-style')}
      value={style}
      project={about.project}
      at={about.at}
      none={t('adjust-text-style')}
      onchange={(name) => {
        adjusting.sayOfBox({ textStyle: name ?? undefined });
        onkeys();
      }}
      onnew={made}
    />
  </span>
{/if}

<style>
  .style {
    display: inline-flex;
    max-width: 22ch;
  }
</style>
